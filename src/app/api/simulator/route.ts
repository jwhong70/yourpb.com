import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { VALID_SIMULATOR_TICKERS } from '@/data/simulator-universe';

export const revalidate = 3600;

interface PriceRow {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

interface MacroSnapshot {
  tnx: number | null;      // 미 10년물 국채금리 (%)
  irx: number | null;      // 미 3개월 단기금리 (%)
  spread: number | null;   // 장단기 금리차 (10Y - 3M)
  vix: number | null;      // 공포지수 VIX
  dxy: number | null;      // 달러 인덱스
  oil: number | null;      // WTI 유가
  usdkrw: number | null;   // 원/달러 환율
}

const LEVERAGE_KEYWORDS = [
  '레버리지',
  '인버스',
  'LEVERAGED',
  'INVERSE',
  '2X',
  '3X',
  'BEAR',
  'BULL 2X',
  'BULL 3X',
  'ULTRASHORT',
  'ULTRA SHORT',
  'ULTRA PRO',
  'ULTRA QQQ',
  'ULTRA S&P',
  'SHORT ',
];

function isLeveragedOrInverse(row: { leverage?: string | null; name?: string | null }): boolean {
  const lev = String(row.leverage ?? '').trim().toUpperCase();
  if (!['', 'NONE', 'NULL', '1', '1X', '1.0'].includes(lev)) return true;
  const nameU = String(row.name ?? '').toUpperCase();
  return LEVERAGE_KEYWORDS.some((kw) => nameU.includes(kw));
}

export async function GET(req: NextRequest) {
  const ticker = (req.nextUrl.searchParams.get('ticker') || 'SPY').trim().toUpperCase();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ error: 'Supabase 환경변수가 설정되지 않았습니다.' }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false },
  });

  // 36종 대표 유니버스 밖 티커는 순수 1배수 ETF인지 DB 검증 후 허용
  if (!VALID_SIMULATOR_TICKERS.has(ticker)) {
    const { data: meta } = await supabase
      .from('etf_list')
      .select('ticker, name, leverage')
      .eq('ticker', ticker)
      .maybeSingle();

    if (!meta || isLeveragedOrInverse(meta)) {
      return NextResponse.json({ error: '순수 1배수 정방향 ETF만 지원합니다.' }, { status: 400 });
    }
  }

  // 1) 대상 ETF 주봉 전체 조회
  const { data: priceData, error: priceErr } = await supabase
    .from('etf_prices')
    .select('date, open, high, low, close')
    .eq('ticker', ticker)
    .order('date', { ascending: true })
    .limit(600);

  if (priceErr || !priceData || priceData.length === 0) {
    return NextResponse.json(
      { error: `${ticker} 주봉 시세를 찾을 수 없습니다.` },
      { status: 404 }
    );
  }

  // 2) 핵심 매크로 지표 6종 + 벤치마크 2종(ACWI, KODEX 200) 병렬 조회
  const macroTickers = ['^TNX', '^IRX', '^VIX', 'DX-Y.NYB', 'CL=F', 'KRW=X'];
  const [macroRes, acwiRes, kodexRes] = await Promise.all([
    Promise.all(
      macroTickers.map((mt) =>
        supabase
          .from('index_prices')
          .select('date, close')
          .eq('ticker', mt)
          .order('date', { ascending: true })
          .limit(600)
      )
    ),
    supabase
      .from('etf_prices')
      .select('date, close')
      .eq('ticker', 'ACWI')
      .order('date', { ascending: true })
      .limit(600),
    supabase
      .from('etf_prices')
      .select('date, close')
      .eq('ticker', '069500.KS')
      .order('date', { ascending: true })
      .limit(600),
  ]);

  const toCloseMap = (rows: { date: string; close: number }[] | null) => {
    const m: Record<string, number> = {};
    for (const r of rows || []) {
      if (r.date && typeof r.close === 'number' && Number.isFinite(r.close)) {
        m[String(r.date)] = Number(r.close.toFixed(2));
      }
    }
    return m;
  };
  const acwiMap = toCloseMap(acwiRes.data as { date: string; close: number }[] | null);
  const kodexMap = toCloseMap(kodexRes.data as { date: string; close: number }[] | null);

  const macroMaps: Record<string, Map<string, number>> = {};
  macroTickers.forEach((mt, idx) => {
    const map = new Map<string, number>();
    const rows = macroRes[idx].data || [];
    for (const r of rows) {
      if (r.date && typeof r.close === 'number' && Number.isFinite(r.close)) {
        map.set(String(r.date), r.close);
      }
    }
    macroMaps[mt] = map;
  });

  // 3) 주봉별 MA5, MA20, 이격도, 52주 고점 대비 낙폭, 매크로 스냅샷 계산
  const lastSeen: Record<string, number | null> = {
    '^TNX': null,
    '^IRX': null,
    '^VIX': null,
    'DX-Y.NYB': null,
    'CL=F': null,
    'KRW=X': null,
  };

  const closes: number[] = [];
  const highs: number[] = [];

  const bars = (priceData as PriceRow[]).map((row, i) => {
    const d = String(row.date);
    const o = Number(row.open ?? row.close);
    const h = Number(row.high ?? row.close);
    const l = Number(row.low ?? row.close);
    const c = Number(row.close);
    closes.push(c);
    highs.push(h);

    for (const mt of macroTickers) {
      const v = macroMaps[mt].get(d);
      if (v !== undefined) lastSeen[mt] = v;
    }

    const ma5 =
      i >= 4
        ? closes.slice(i - 4, i + 1).reduce((a, b) => a + b, 0) / 5
        : null;
    const ma20 =
      i >= 19
        ? closes.slice(i - 19, i + 1).reduce((a, b) => a + b, 0) / 20
        : null;
    const spreadPct =
      ma5 !== null && ma20 !== null && ma20 !== 0
        ? (ma5 / ma20 - 1) * 100
        : null;
    const high52w = Math.max(...highs.slice(Math.max(0, i - 51), i + 1));
    const dd52w = high52w > 0 ? (c / high52w - 1) * 100 : 0;

    let signal: 'golden' | 'dead' | 'na' = 'na';
    if (ma5 !== null && ma20 !== null) {
      signal = ma5 > ma20 ? 'golden' : 'dead';
    }

    const tnx = lastSeen['^TNX'];
    const irx = lastSeen['^IRX'];
    const macro: MacroSnapshot = {
      tnx: tnx !== null ? Number(tnx.toFixed(2)) : null,
      irx: irx !== null ? Number(irx.toFixed(2)) : null,
      spread:
        tnx !== null && irx !== null ? Number((tnx - irx).toFixed(2)) : null,
      vix: lastSeen['^VIX'] !== null ? Number(lastSeen['^VIX']!.toFixed(1)) : null,
      dxy: lastSeen['DX-Y.NYB'] !== null ? Number(lastSeen['DX-Y.NYB']!.toFixed(1)) : null,
      oil: lastSeen['CL=F'] !== null ? Number(lastSeen['CL=F']!.toFixed(1)) : null,
      usdkrw: lastSeen['KRW=X'] !== null ? Math.round(lastSeen['KRW=X']!) : null,
    };

    return {
      date: d,
      open: Number(o.toFixed(2)),
      high: Number(h.toFixed(2)),
      low: Number(l.toFixed(2)),
      close: Number(c.toFixed(2)),
      ma5: ma5 !== null ? Number(ma5.toFixed(2)) : null,
      ma20: ma20 !== null ? Number(ma20.toFixed(2)) : null,
      spreadPct: spreadPct !== null ? Number(spreadPct.toFixed(1)) : null,
      dd52w: Number(dd52w.toFixed(1)),
      signal,
      macro,
    };
  });

  return NextResponse.json({
    ticker,
    bars,
    benchmarks: {
      acwi: acwiMap,
      kodex200: kodexMap,
    },
  });
}

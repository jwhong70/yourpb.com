import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const revalidate = 3600;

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

const CATEGORY_ORDER: { key: string; label: string }[] = [
  { key: 'market', label: '시장' },
  { key: 'sector', label: '섹터' },
  { key: 'theme', label: '테마' },
  { key: 'bond', label: '채권' },
  { key: 'alt', label: '대체' },
];

const CATEGORY_MAP = new Map<string, string>([
  ['시장', 'market'],
  ['섹터', 'sector'],
  ['테마', 'theme'],
  ['채권', 'bond'],
  ['대체', 'alt'],
]);

function isLeveragedOrInverse(row: { leverage?: string | null; name?: string | null }): boolean {
  const lev = String(row.leverage ?? '').trim().toUpperCase();
  if (!['', 'NONE', 'NULL', '1', '1X', '1.0'].includes(lev)) return true;
  const nameU = String(row.name ?? '').toUpperCase();
  return LEVERAGE_KEYWORDS.some((kw) => nameU.includes(kw));
}

export async function GET() {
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

  const { data, error } = await supabase
    .from('etf_list')
    .select('ticker, name, category, leverage')
    .order('ticker', { ascending: true })
    .limit(1000);

  if (error || !data) {
    return NextResponse.json({ error: 'ETF 목록을 불러오지 못했습니다.' }, { status: 500 });
  }

  const grouped = new Map<string, { ticker: string; name: string; category: string }[]>();
  for (const c of CATEGORY_ORDER) grouped.set(c.key, []);

  for (const row of data) {
    if (isLeveragedOrInverse(row)) continue;
    const catKey = CATEGORY_MAP.get(String(row.category ?? '').trim()) || 'theme';
    grouped.get(catKey)?.push({
      ticker: String(row.ticker),
      name: String(row.name || row.ticker),
      category: catKey,
    });
  }

  const categories = CATEGORY_ORDER.map((c) => ({
    key: c.key,
    label: c.label,
    items: (grouped.get(c.key) || []).sort((a, b) => a.ticker.localeCompare(b.ticker)),
  })).filter((c) => c.items.length > 0);

  const totalCount = categories.reduce((acc, c) => acc + c.items.length, 0);

  return NextResponse.json({ totalCount, categories });
}

import React from 'react';
import { notFound } from 'next/navigation';
import {
  Award,
  Download,
  Brain,
  TrendingUp,
  TrendingDown,
  Minus
} from 'lucide-react';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { unstable_cache } from 'next/cache';
import { supabase as publicSupabase } from '@/lib/supabase';
import { getSessionUser } from '@/app/actions/auth';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PremiumPaywall from '@/components/PremiumPaywall';
import MemberPaywall from '@/components/MemberPaywall';
import BackToListButton from '@/components/BackToListButton';
import TickerFaqAccordion from '@/components/TickerFaqAccordion';
import type { Metadata } from 'next';

// 차트 컴포넌트 Dynamic Import (초기 렌더링 최적화)
const AssetCandleChart = dynamic(() => import('@/components/AssetCandleChart'), {
  ssr: true,
  loading: () => <div className="h-64 bg-box-bg border border-black animate-pulse" />
});
const PerformanceChart = dynamic(() => import('@/components/PerformanceChart'), {
  ssr: true,
  loading: () => <div className="h-64 bg-box-bg border border-black animate-pulse" />
});

const MASTER_NAME_KO: Record<string, string> = {
  // 영문 키
  'Warren Buffett': '워런 버핏',
  'Cathie Wood': '캐시 우드',
  'Fundamental Analyst': '기본적 분석가 (당신의 피비)',
  'Bill Ackman': '빌 애크먼',
  'Charlie Munger': '찰리 멍거',
  'Peter Lynch': '피터 린치',
  'Michael Burry': '마이클 버리',
  'Aswath Damodaran': '아스워드 다모다란',
  'Technical Analyst': '기술적 분석가 (당신의 피비)',
  'Benjamin Graham': '벤자민 그레이엄',
  'Terry Smith': '테리 스미스',
  'James O\'Shaughnessy': '제임스 오쇼너시',
  'Philip Fisher': '필립 피셔',
  'John Templeton': '존 템플턴',
  'David Dreman': '데이비드 드레먼',
  'John Neff': '존 네프',
  'Pat Dorsey': '팻 도시',
  'Christopher Browne': '크리스토퍼 브라운',
  'Peter Cundill': '피터 컨딜',
  'Christopher Browne / Peter Cundill': '브라운/컨딜 (안전마진)',
  'Michael Mauboussin': '마이클 모부신',
  'Anthony Bolton': '앤서니 볼튼',

  // 한글 키 (DB 저장 규격 대응)
  '워런 버핏': '워런 버핏',
  '캐시 우드': '캐시 우드',
  '기본적 분석가': '기본적 분석가 (당신의 피비)',
  '기본적 분석가 (수석 피비)': '기본적 분석가 (당신의 피비)',
  '빌 애크먼': '빌 애크먼',
  '찰리 멍거': '찰리 멍거',
  '피터 린치': '피터 린치',
  '마이클 버리': '마이클 버리',
  '아스워드 다모다란': '아스워드 다모다란',
  '기술적 분석가': '기술적 분석가 (당신의 피비)',
  '기술적 분석가 (수석 피비)': '기술적 분석가 (당신의 피비)',
  '벤자민 그레이엄': '벤자민 그레이엄',
  '테리 스미스': '테리 스미스',
  '제임스 오쇼너시': '제임스 오쇼너시',
  '필립 피셔': '필립 피셔',
  '존 템플턴': '존 템플턴',
  '데이비드 드레먼': '데이비드 드레먼',
  '존 네프': '존 네프',
  '팻 도시': '팻 도시',
  '크리스토퍼 브라운': '크리스토퍼 브라운',
  '피터 컨딜': '피터 컨딜',
  '브라운/컨딜 (안전마진)': '브라운/컨딜 (안전마진)',
  '마이클 모부신': '마이클 모부신',
  '앤서니 볼튼': '앤서니 볼튼'
};

const MASTER_AVATAR_MAP: Record<string, string> = {
  // 영문 키
  'Warren Buffett': '/avatars/masters/buffett.webp',
  'Cathie Wood': '/avatars/masters/wood.webp',
  'Fundamental Analyst': '/avatars/masters/hong.webp',
  'Bill Ackman': '/avatars/masters/ackman.webp',
  'Charlie Munger': '/avatars/masters/munger.webp',
  'Peter Lynch': '/avatars/masters/lynch.webp',
  'Michael Burry': '/avatars/masters/burry.webp',
  'Aswath Damodaran': '/avatars/masters/damodaran.webp',
  'Technical Analyst': '/avatars/masters/hong.webp',
  'Benjamin Graham': '/avatars/masters/graham.webp',
  'Terry Smith': '/avatars/masters/smith.webp',
  'James O\'Shaughnessy': '/avatars/masters/oshaughnessy.webp',
  'Philip Fisher': '/avatars/masters/fisher.webp',
  'John Templeton': '/avatars/masters/templeton.webp',
  'David Dreman': '/avatars/masters/dreman.webp',
  'John Neff': '/avatars/masters/neff.webp',
  'Pat Dorsey': '/avatars/masters/dorsey.webp',
  'Christopher Browne': '/avatars/masters/browne.webp',
  'Peter Cundill': '/avatars/masters/cundill.webp',
  'Christopher Browne / Peter Cundill': '/avatars/masters/cundill.webp',
  'Michael Mauboussin': '/avatars/masters/mauboussin.webp',
  'Anthony Bolton': '/avatars/masters/bolton.webp',

  // 한글 키 (DB 저장 규격 대응)
  '워런 버핏': '/avatars/masters/buffett.webp',
  '캐시 우드': '/avatars/masters/wood.webp',
  '기본적 분석가': '/avatars/masters/hong.webp',
  '기본적 분석가 (수석 피비)': '/avatars/masters/hong.webp',
  '기술적 분석가': '/avatars/masters/hong.webp',
  '기술적 분석가 (수석 피비)': '/avatars/masters/hong.webp',
  '빌 애크먼': '/avatars/masters/ackman.webp',
  '찰리 멍거': '/avatars/masters/munger.webp',
  '피터 린치': '/avatars/masters/lynch.webp',
  '마이클 버리': '/avatars/masters/burry.webp',
  '아스워드 다모다란': '/avatars/masters/damodaran.webp',
  '벤자민 그레이엄': '/avatars/masters/graham.webp',
  '테리 스미스': '/avatars/masters/smith.webp',
  '제임스 오쇼너시': '/avatars/masters/oshaughnessy.webp',
  '필립 피셔': '/avatars/masters/fisher.webp',
  '존 템플턴': '/avatars/masters/templeton.webp',
  '데이비드 드레먼': '/avatars/masters/dreman.webp',
  '존 네프': '/avatars/masters/neff.webp',
  '팻 도시': '/avatars/masters/dorsey.webp',
  '크리스토퍼 브라운': '/avatars/masters/browne.webp',
  '피터 컨딜': '/avatars/masters/cundill.webp',
  '브라운/컨딜 (안전마진)': '/avatars/masters/cundill.webp',
  '마이클 모부신': '/avatars/masters/mauboussin.webp',
  '앤서니 볼튼': '/avatars/masters/bolton.webp'
};

const getKoreanName = (name: string) => MASTER_NAME_KO[name] || name;
const getMasterAvatar = (name: string) => MASTER_AVATAR_MAP[name] || '/avatars/masters/hong.webp';

interface PageProps {
  params: Promise<{ ticker: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { ticker } = await params;
  const cleanTicker = ticker ? ticker.toUpperCase() : '';

  return {
    title: `${cleanTicker} 대형 우량주 진단 & 펀더멘털 분석 | 당신의 피비`,
    description: `당신의 피비 ${cleanTicker} 개별주 심층 진단: 밸류에이션, 글로벌 ETF 속 편입 비중 엑스레이, 대가들의 투자 관점 및 성과 추이 분석`,
    openGraph: {
      title: `${cleanTicker} 대형 우량주 진단 & 펀더멘털 분석 | 당신의 피비`,
      description: `당신의 피비 ${cleanTicker} 개별주 심층 진단: 밸류에이션 및 ETF 속 편입 비중 엑스레이`,
      url: `https://yourpb.vercel.app/stock/${cleanTicker}`,
      siteName: '당신의 피비',
    },
  };
}

async function fetchStockDetailFromDb(tickerInput: string) {
  const cleanTicker = tickerInput.trim().toUpperCase();

  // 1. 원본 티커로 직접 조회 (maybeSingle 사용으로 PGRST116 에러 방지)
  let { data: stock } = await publicSupabase
    .from('stock_list')
    .select('*')
    .eq('ticker', cleanTicker)
    .maybeSingle();

  // 2. 만약 없고 6자리 한국 종목코드인 경우 .KS / .KQ 자동 매칭 시도
  if (!stock && /^\d{6}$/.test(cleanTicker)) {
    const ksRes = await publicSupabase
      .from('stock_list')
      .select('*')
      .eq('ticker', `${cleanTicker}.KS`)
      .maybeSingle();
    if (ksRes.data) {
      stock = ksRes.data;
    } else {
      const kqRes = await publicSupabase
        .from('stock_list')
        .select('*')
        .eq('ticker', `${cleanTicker}.KQ`)
        .maybeSingle();
      if (kqRes.data) {
        stock = kqRes.data;
      }
    }
  }

  // 3. 만약 대소문자나 점(.) 표기 차이 등을 위해 ilike 매칭 시도
  if (!stock) {
    const ilikeRes = await publicSupabase
      .from('stock_list')
      .select('*')
      .ilike('ticker', cleanTicker)
      .maybeSingle();
    if (ilikeRes.data) {
      stock = ilikeRes.data;
    }
  }

  // 매칭된 종목이 없으면 404 반환
  if (!stock) {
    return {
      stock: null,
      rawPrices: [],
      rawSignals: [],
      isNotFound: true,
      actualTicker: cleanTicker
    };
  }

  const actualTicker = stock.ticker;

  // 4. 실제 DB 매칭 티커로 가격 데이터 및 시그널 병렬 조회
  const [pricesRes, signalsRes] = await Promise.all([
    publicSupabase
      .from('stock_prices')
      .select('date, open, high, low, close, yield_1w, yield_5w, yield_20w, yield_60w, yield_120w')
      .eq('ticker', actualTicker)
      .order('date', { ascending: false })
      .limit(5000),
    publicSupabase
      .from('stock_signals')
      .select('analyst_name, signal, confidence, reasoning')
      .eq('ticker', actualTicker)
  ]);

  return {
    stock,
    rawPrices: pricesRes.data || [],
    rawSignals: signalsRes.data || [],
    isNotFound: false,
    actualTicker
  };
}

const getCachedStockDetail = (ticker: string) => {
  const cleanTicker = ticker.trim().toUpperCase();
  return unstable_cache(
    () => fetchStockDetailFromDb(cleanTicker),
    ['stock-detail-page-v4', cleanTicker],
    { revalidate: 3600, tags: [`stock-${cleanTicker}`] }
  )();
};

export default async function StockDetailPage({ params }: PageProps) {
  // 1. URL 매개변수 디코딩 및 티커 대문자화
  const { ticker: rawTicker } = await params;
  const tickerInput = decodeURIComponent(rawTicker || '').trim();

  // 2. 캐시된 주식 상세 데이터 조회 (스마트 폴백 적용)
  const { stock, rawPrices, rawSignals, isNotFound, actualTicker } = await getCachedStockDetail(tickerInput);

  // stock_list 정보가 없다면 유효하지 않은 티커이므로 404 처리
  if (isNotFound || !stock) {
    return notFound();
  }

  const ticker = actualTicker;

  // 3. 로그인 세션 및 프리미엄 구독 상태 조회
  const user = await getSessionUser();
  const isLoggedIn = !!user;
  const isPremium = user?.membership_status === 'premium';
  const isSamplePublic = ticker.toUpperCase() === 'NVDA';
  const canViewBasicContent = isLoggedIn || isSamplePublic;

  let prices = canViewBasicContent ? rawPrices : [];
  let signals: typeof rawSignals = [];
  let bullishCount = 0;
  let neutralCount = 0;
  let bearishCount = 0;
  let totalSignalCount = 0;
  let latestPrice = prices.length > 0 ? prices[0] : null;
  let closePrice: number | null = null;
  let yield_1w: number | null = null;
  let yield_5w: number | null = null;
  let yield_20w: number | null = null;
  let yield_60w: number | null = null;
  let yield_120w: number | null = null;

  if (isLoggedIn) {
    // 4. 회원의 경우 실제 캐시된 주가 데이터 제공
    prices = rawPrices;
    // 'Christopher Browne / Peter Cundill' (또는 '브라운/컨딜 (안전마진)')을 크리스토퍼 브라운과 피터 컨딜 2개의 독립 카드로 자동 분리 (총 21인, 3열 그리드 완성)
    const expandedSignals = (rawSignals || []).flatMap((sig) => {
      const name = (sig.analyst_name || '').trim();
      if (name === 'Christopher Browne / Peter Cundill' || name === '브라운/컨딜 (안전마진)') {
        return [
          { ...sig, analyst_name: '크리스토퍼 브라운' },
          { ...sig, analyst_name: '피터 컨딜' }
        ];
      }
      return [sig];
    });

    totalSignalCount = expandedSignals.length;
    bullishCount = expandedSignals.filter(s => s.signal === 'Bullish').length;
    neutralCount = expandedSignals.filter(s => s.signal === 'Neutral').length;
    bearishCount = expandedSignals.filter(s => s.signal === 'Bearish').length;

    // B안: 유료 회원은 전체(21명), 무료 회원은 상위 3명 맛보기만 서버에서 전달
    signals = isPremium ? expandedSignals : expandedSignals.slice(0, 3);

    latestPrice = prices.length > 0 ? prices[0] : null;
    closePrice = latestPrice ? Number(latestPrice.close) : null;
    yield_1w = latestPrice ? Number(latestPrice.yield_1w) : null;
    yield_5w = latestPrice ? Number(latestPrice.yield_5w) : null;
    yield_20w = latestPrice ? Number(latestPrice.yield_20w) : null;
    yield_60w = latestPrice ? Number(latestPrice.yield_60w) : null;
    yield_120w = latestPrice ? Number(latestPrice.yield_120w) : null;
  } else {
    // 4. 비회원의 경우 120주 가상 Mock 주가 데이터 생성 및 Mock 수익률 지정 (서버 단에서 실제 중요 정보 가림)
    prices = Array.from({ length: 120 }).map((_, idx) => {
      const d = new Date();
      d.setDate(d.getDate() - idx * 7);
      const dateStr = d.toISOString().split('T')[0];

      // 완만하게 파동 치며 변동하는 Mock 주가 캔들 형태 생성
      const base = 100 + Math.sin(idx * 0.15) * 8;
      return {
        date: dateStr,
        open: base,
        high: base + 2.5,
        low: base - 2.5,
        close: base + 1.1,
        yield_1w: 1.2,
        yield_5w: 3.5,
        yield_20w: 12.4,
        yield_60w: 24.8,
        yield_120w: 52.1,
      };
    });

    closePrice = 101.1;
    yield_1w = 1.2;
    yield_5w = 3.5;
    yield_20w = 12.4;
    yield_60w = 24.8;
    yield_120w = 52.1;
  }

  // 5. Storage Public URL 획득 (캐시 버스팅 쿼리 파라미터 적용하여 브라우저 이전 캐시 방지)
  const rawReportUrl = isPremium
    ? publicSupabase.storage.from('upload').getPublicUrl(`report-stock/${ticker}.pdf`).data.publicUrl
    : '';
  const reportUrl = rawReportUrl
    ? `${rawReportUrl}?t=${new Date(stock.updated_at || '1970-01-01').getTime()}`
    : '';

  // 포맷 헬퍼 함수
  const formatPrice = (val: number | null | undefined) => {
    if (val === null || val === undefined || isNaN(val)) return '-';
    return val % 1 === 0
      ? val.toLocaleString(undefined, { maximumFractionDigits: 0 })
      : val.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground font-sans">
      <Header initialUser={user} />
      <main className="grow pt-20">
        <div className="pt-8 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 mt-10">
          {/* 상단 네비게이션 및 타이틀 */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <BackToListButton fallbackUrl="/stock" />

              {isPremium ? (
                <span className="flex items-center gap-1.5 text-xs font-bold text-white bg-[#EA580C] border border-[#EA580C]/40 px-3 py-1 rounded-full shadow-lg select-none">
                  <Award className="w-4 h-4 text-white" />
                  Premium Access
                </span>
              ) : isLoggedIn ? (
                <span className="flex items-center gap-1.5 text-xs font-bold text-[#9A3412] bg-[#EA580C]/12 border border-[#EA580C]/30 px-3 py-1 rounded-full select-none">
                  Member Access
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-xs font-bold text-gray-500 bg-gray-100 border border-gray-300 px-3 py-1 rounded-full select-none">
                  Guest Preview
                </span>
              )}
            </div>

            {/* 종목명과 티커 박스 */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-2.5 py-1 text-xs font-extrabold bg-dark-surface text-white rounded-none uppercase tracking-wider">
                  {stock.listed === 'us' ? 'US Stock' : 'KR Stock'}
                </span>
                <span className="px-2.5 py-1 text-xs font-bold bg-white text-gray-700 border border-black/15 rounded-none tabular-nums">
                  현재가: {closePrice !== null ? formatPrice(closePrice) : '-'}
                </span>
              </div>
              <h1 className="text-lg sm:text-2xl font-black tracking-tight break-keep">
                {stock.name}{' '}
                <span className="text-base sm:text-xl font-bold uppercase text-gray-600 whitespace-nowrap">
                  ({ticker})
                </span>
              </h1>
            </div>
          </div>

          {/* 3. MEMBER CONTENT AREA (대표 샘플 NVDA는 기본 차트·개요 비로그인 체험 공개) */}
          <div className="relative">

            {/* 비회원의 경우 블러 효과 및 상단 즉각 노출 회원 전용 게이트 적용 */}
            {!canViewBasicContent && (
              <div className="absolute inset-0 z-20 flex items-start justify-center p-4 pt-6 sm:pt-10 bg-background/20 backdrop-blur-md overflow-hidden">
                <div className="w-full max-w-4xl mx-auto shadow-2xl">
                  <MemberPaywall
                    returnUrl={`/stock/${ticker}`}
                    title="개별주 심층 분석은 회원 전용입니다."
                    description="무료 회원가입 및 로그인 후 1,000여 개 글로벌 우량주의 산업 분류, 기업 개요, 120주 주봉 캔들 차트, 기간별 수익률 및 투자 대가 종합 의견을 확인해 보세요."
                  />
                </div>
              </div>
            )}

            {/* 회원 전용 대시보드 뷰포트 */}
            <div className={`space-y-8 transition-all duration-500 ${!canViewBasicContent ? 'blur-md pointer-events-none opacity-40 select-none' : ''}`}>

              {/* 분류체계 박스, 개요를 반응형 2단 그리드로 가로/세로 배치 (480px 분기) */}
              <div className="grid grid-cols-1 min-[480px]:grid-cols-2 gap-6 sm:gap-8">

                {/* 1단: 주식 기초 정보 (컴팩트 폰트) */}
                <section className="p-3.5 sm:p-5 rounded-none bg-white border border-black/10 shadow-xs flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute -right-20 -top-20 w-60 h-60 rounded-full bg-navy/20 blur-[60px] pointer-events-none" />
                  <div>
                    <div className="text-[#000000]/60 text-xs uppercase tracking-wider mb-2">
                      <span>주식 기초 정보 (Basic Info)</span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="p-2 rounded-none bg-[#F9F8F6]">
                        <span className="text-xs font-medium text-gray-500 block mb-0.5">회사명 (티커)</span>
                        <span className="text-sm font-bold text-gray-900 truncate block">
                          {stock.name} ({stock.ticker})
                        </span>
                      </div>
                      <div className="p-2 rounded-none bg-[#F9F8F6]">
                        <span className="text-xs font-medium text-gray-500 block mb-0.5">대분류 (Sector)</span>
                        <span className="text-sm font-bold text-gray-900 truncate block">
                          {canViewBasicContent ? (stock.sector2 || '-') : '••••'}
                        </span>
                      </div>
                      <div className="p-2 rounded-none bg-[#F9F8F6]">
                        <span className="text-xs font-medium text-gray-500 block mb-0.5">중분류 (Industry)</span>
                        <span className="text-sm font-bold text-gray-900 truncate block">
                          {canViewBasicContent ? (stock.industry2 || '-') : '••••'}
                        </span>
                      </div>
                      <div className="p-2 rounded-none bg-[#F9F8F6]">
                        <span className="text-xs font-medium text-gray-500 block mb-0.5">부문 (Divisions)</span>
                        <span className="text-sm font-bold text-gray-900 truncate block whitespace-pre-line">
                          {canViewBasicContent ? (stock.divisions || '정보 없음') : '••••'}
                        </span>
                      </div>
                    </div>
                  </div>
                </section>

                {/* 2단: 개요 (Description) */}
                <div className="p-3.5 sm:p-5 rounded-none bg-white border border-black/10 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="text-[#000000]/60 text-xs uppercase tracking-wider mb-2">
                      <span>기업 개요 (Overview)</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold mb-2 select-none">기업 소개 및 투자 가이드</h3>
                    <p className="text-gray-800 text-sm font-normal leading-relaxed whitespace-pre-line font-sans text-pretty break-keep">
                      {canViewBasicContent
                        ? (stock.description || '이 종목에 대한 상세 리서치 요약 정보가 아직 등록되지 않았습니다.')
                        : '회원에게만 공개되는 기업 개요 정보입니다. 무료 회원가입 및 로그인을 통해 전체 기업 정보와 리서치 분석 자료를 확인해 보세요.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* 차트 영역 (반응형 2단 - 웹: 가로, 앱: 세로) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <AssetCandleChart prices={prices} source="yfinance" />
                <PerformanceChart
                  yield_1w={yield_1w}
                  yield_5w={yield_5w}
                  yield_20w={yield_20w}
                  yield_60w={yield_60w}
                  yield_120w={yield_120w}
                  source="yfinance"
                  assetType="stock"
                />
              </div>

              {/* 리서치 보고서 PDF 다운로드 버튼 */}
              <div className="flex justify-center py-4">
                {isPremium ? (
                  <a
                    href={reportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full max-w-md flex items-center justify-center gap-2.5 px-6 py-4.5 bg-dark-surface hover:bg-dark-surface-hover active:scale-95 text-white font-black rounded-none shadow-lg transition-all cursor-pointer text-base"
                  >
                    <Download className="w-5 h-5" />
                    <span>보고서 PDF 다운로드</span>
                  </a>
                ) : (
                  <button
                    disabled
                    className="w-full max-w-md flex items-center justify-center gap-2.5 px-6 py-4.5 bg-gray-100 text-gray-400 font-extrabold rounded-none cursor-not-allowed text-base border border-gray-200"
                  >
                    <Download className="w-5 h-5" />
                    <span>보고서 다운로드 (구독 회원 전용)</span>
                  </button>
                )}
              </div>

              {/* 대가별 AI 투자 시그널 섹션 (B안: 무료 회원에게 종합 게이지 + 상위 3명 맛보기 공개, 나머지 유료 잠금) */}
              {isLoggedIn && totalSignalCount > 0 && (
                <section className="space-y-6 pt-4">
                  <div className="ui-section-heading">
                    <h2 className="text-xl sm:text-2xl font-black flex items-center gap-2">
                      <Brain className="w-6 h-6 text-brand animate-pulse" />
                      <span>21대 투자 대가 및 AI 종합 분석</span>
                    </h2>
                    <p className="text-sm font-semibold text-gray-500 mt-1 leading-relaxed text-pretty break-keep">
                      전설적인 투자 대가들의 투자원칙과 AI 모델의 투자전략을 적용한 이 종목에 대한 투자 의견 및 세부 판단입니다.<br />
                      <strong className="text-red-600 font-extrabold">※ 참고용으로만 활용하십시오. 제시되는 투자 의견은 수익률을 보장하는 것이 아닙니다.</strong>
                    </p>
                  </div>

                  {/* 상단: 종합 의견 게이지 바 */}
                  <div className="p-5 bg-white border border-black/10 rounded-none shadow-xs space-y-4">
                    <h3 className="text-base font-extrabold">종합 투자 매력도 의견 분포</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
                      {/* Bullish */}
                      <div className="p-3 bg-green-50 border border-green-200 flex items-center justify-between rounded-none">
                        <div>
                          <span className="text-sm font-bold text-green-800 block">매수 우세 (Bullish)</span>
                          <span className="text-2xl font-black text-green-900">{bullishCount}명</span>
                        </div>
                        <TrendingUp className="w-8 h-8 text-green-600 opacity-80" />
                      </div>
                      {/* Neutral */}
                      <div className="p-3 bg-amber-50 border border-amber-200 flex items-center justify-between rounded-none">
                        <div>
                          <span className="text-sm font-bold text-amber-800 block">중립 관망 (Neutral)</span>
                          <span className="text-2xl font-black text-amber-900">{neutralCount}명</span>
                        </div>
                        <Minus className="w-8 h-8 text-amber-600 opacity-80" />
                      </div>
                      {/* Bearish */}
                      <div className="p-3 bg-red-50 border border-red-200 flex items-center justify-between rounded-none">
                        <div>
                          <span className="text-sm font-bold text-red-800 block">매도 경계 (Bearish)</span>
                          <span className="text-2xl font-black text-red-900">{bearishCount}명</span>
                        </div>
                        <TrendingDown className="w-8 h-8 text-red-600 opacity-80" />
                      </div>
                    </div>
                  </div>

                  {/* 하단: 카드 그리드 (유료 회원은 전체, 무료 회원은 상위 3명 맛보기) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {signals.map((sig, idx) => {
                      // 시그널별 뱃지 스타일 정의
                      let badgeBg = 'bg-gray-100 text-gray-800 border-gray-300';
                      let badgeText = '중립';
                      if (sig.signal === 'Bullish') {
                        badgeBg = 'bg-green-100 text-green-800 border-green-300';
                        badgeText = '매수';
                      } else if (sig.signal === 'Bearish') {
                        badgeBg = 'bg-red-100 text-red-800 border-red-300';
                        badgeText = '매도';
                      }

                      return (
                        <div key={idx} className="cv-card p-5 bg-white border border-black/10 rounded-none shadow-xs flex flex-col justify-between hover:border-brand/40 hover:shadow-md transition-all relative overflow-hidden group">
                          {/* 탑 헤더 영역 */}
                          <div>
                            <div className="flex items-start justify-between mb-4 gap-3">
                              {/* 좌측: 대가 이름 및 매수/매도 뱃지 */}
                              <div className="flex flex-col justify-center gap-1.5 min-w-0">
                                <span className="text-base font-extrabold text-gray-900 tracking-tight">
                                  {getKoreanName(sig.analyst_name)}
                                </span>
                                <div className="flex items-center">
                                  <span className={`px-2.5 py-0.5 text-xs font-black border uppercase tracking-wider rounded-none ${badgeBg}`}>
                                    {badgeText}
                                  </span>
                                </div>
                              </div>

                              {/* 우측: 3D 픽사 아바타 (좌측 텍스트를 응시하는 시선 구도) */}
                              <div className="shrink-0 relative group-hover:scale-105 transition-transform duration-300">
                                <Image
                                  src={getMasterAvatar(sig.analyst_name)}
                                  alt={getKoreanName(sig.analyst_name)}
                                  width={44}
                                  height={44}
                                  className="w-11 h-11 rounded-full object-cover border-2 border-[#EA580C]/80 shadow-sm bg-gray-900"
                                  loading="lazy"
                                />
                              </div>
                            </div>
                            
                            {/* 신뢰도 게이지 바 */}
                            <div className="mb-4">
                              <div className="flex justify-between items-center text-xs font-bold text-gray-500 mb-1 tabular-nums">
                                <span>AI 분석 신뢰도</span>
                                <span>{sig.confidence}%</span>
                              </div>
                              <div className="w-full bg-gray-200 h-1.5 rounded-none overflow-hidden">
                                <div 
                                  className={`h-full transition-all duration-500 ${
                                    sig.signal === 'Bullish' ? 'bg-green-600' : sig.signal === 'Bearish' ? 'bg-red-600' : 'bg-amber-500'
                                  }`} 
                                  style={{ width: `${sig.confidence}%` }}
                                />
                              </div>
                            </div>

                            {/* 분석 세부 내용 */}
                            <p className="text-gray-700 text-sm font-semibold leading-relaxed font-sans whitespace-pre-line italic text-pretty break-keep">
                              &ldquo;{sig.reasoning}&rdquo;
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* 무료 회원에게만 노출: 나머지 투자 대가 및 AI 세부 판단 유료 잠금 (B안) */}
                  {!isPremium && totalSignalCount > signals.length && (
                    <div className="relative mt-6 min-h-[460px]">
                      <div className="absolute inset-0 z-20 flex items-center justify-center p-4 bg-background/20 backdrop-blur-md">
                        <div className="w-full max-w-4xl mx-auto shadow-2xl">
                          <PremiumPaywall
                            isLoggedIn={isLoggedIn}
                            returnUrl={`/stock/${ticker}`}
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 blur-md pointer-events-none opacity-40 select-none">
                        {[1, 2, 3].map((item) => (
                          <div key={item} className="p-5 bg-box-bg border border-black rounded-none shadow-md space-y-4">
                            <div className="flex items-center justify-between">
                              <div className="space-y-2">
                                <div className="h-4 w-28 bg-gray-300" />
                                <div className="h-5 w-14 bg-gray-200" />
                              </div>
                              <div className="w-11 h-11 rounded-full bg-gray-300" />
                            </div>
                            <div className="h-2 w-full bg-gray-200" />
                            <div className="space-y-2">
                              <div className="h-3 w-full bg-gray-200" />
                              <div className="h-3 w-5/6 bg-gray-200" />
                              <div className="h-3 w-4/6 bg-gray-200" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* 인스타그램 화요일 릴스 연계 FAQ 아코디언 & FAQPage 스키마 */}
              <TickerFaqAccordion
                ticker={actualTicker}
                name={stock?.name_ko || stock?.name_en}
                isEtf={false}
              />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

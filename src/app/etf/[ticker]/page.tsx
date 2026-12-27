import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  Award,
  Play,
} from 'lucide-react';

import dynamic from 'next/dynamic';
import { unstable_cache } from 'next/cache';
import { supabase as publicSupabase } from '@/lib/supabase';
import { getSessionUser } from '@/app/actions/auth';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import EtfPdfDownloadButton from '@/components/EtfPdfDownloadButton';
import MemberPaywall from '@/components/MemberPaywall';
import BackToListButton from '@/components/BackToListButton';
import TickerFaqAccordion from '@/components/TickerFaqAccordion';
import type { Metadata } from 'next';

// 차트 컴포넌트 Dynamic Import (모바일 초기 렌더링 최적화)
const EtfAllocationCharts = dynamic(() => import('@/components/EtfAllocationCharts'), {
  ssr: true,
  loading: () => <div className="h-64 bg-box-bg border border-black/15 animate-pulse" />
});
const AssetCandleChart = dynamic(() => import('@/components/AssetCandleChart'), {
  ssr: true,
  loading: () => <div className="h-64 bg-box-bg border border-black/15 animate-pulse" />
});
const PerformanceChart = dynamic(() => import('@/components/PerformanceChart'), {
  ssr: true,
  loading: () => <div className="h-64 bg-box-bg border border-black/15 animate-pulse" />
});

interface PageProps {
  params: Promise<{ ticker: string }>;
  searchParams: Promise<{ from?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { ticker } = await params;
  const cleanTicker = ticker ? ticker.toUpperCase() : '';

  return {
    title: `${cleanTicker} ETF 정밀 분석 & 보유종목 엑스레이 | 당신의 피비`,
    description: `당신의 피비 ${cleanTicker} ETF 심층 진단: 상위 10대 편입 종목 엑스레이, P/E, 배당수익률, 주가 추이 및 HRP 분산 관점의 투자 인텔리전스`,
    openGraph: {
      title: `${cleanTicker} ETF 정밀 분석 & 보유종목 엑스레이 | 당신의 피비`,
      description: `당신의 피비 ${cleanTicker} ETF 심층 진단: 상위 10대 편입 종목 엑스레이 및 포트폴리오 가이드`,
      url: `https://yourpb.vercel.app/etf/${cleanTicker}`,
      siteName: '당신의 피비',
    },
  };
}

async function fetchEtfDetailFromDb(tickerInput: string) {
  const cleanTicker = tickerInput.trim().toUpperCase();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let etf: any = null;

  // 1. 정확한 티커 일치 조회 (.maybeSingle()로 PGRST116 예외 방지)
  const exactRes = await publicSupabase
    .from('etf_list')
    .select('*')
    .eq('ticker', cleanTicker)
    .maybeSingle();

  if (exactRes.data) {
    etf = exactRes.data;
  }

  // 2. 한국 주식/ETF 6자리 숫자 코드 처리 (.KS / .KQ 자동 폴백)
  if (!etf && /^\d{6}$/.test(cleanTicker)) {
    const ksRes = await publicSupabase
      .from('etf_list')
      .select('*')
      .eq('ticker', `${cleanTicker}.KS`)
      .maybeSingle();
    if (ksRes.data) {
      etf = ksRes.data;
    } else {
      const kqRes = await publicSupabase
        .from('etf_list')
        .select('*')
        .eq('ticker', `${cleanTicker}.KQ`)
        .maybeSingle();
      if (kqRes.data) {
        etf = kqRes.data;
      }
    }
  }

  // 3. 대소문자 차이 ilike 매칭
  if (!etf) {
    const ilikeRes = await publicSupabase
      .from('etf_list')
      .select('*')
      .ilike('ticker', cleanTicker)
      .maybeSingle();
    if (ilikeRes.data) {
      etf = ilikeRes.data;
    }
  }

  if (!etf) {
    return {
      etfList: null,
      etfInfo: null,
      allocations: [],
      holdings: [],
      prices: [],
      isNotFound: true,
      actualTicker: cleanTicker
    };
  }

  const actualTicker = etf.ticker;

  const [
    etfInfoRes,
    allocationsRes,
    holdingsRes,
    pricesRes
  ] = await Promise.all([
    publicSupabase
      .from('etf_info')
      .select('ticker, pe_ratio, pb_ratio, distribution_yield, yield_to_maturity')
      .eq('ticker', actualTicker)
      .maybeSingle(),
    publicSupabase
      .from('etf_allocations')
      .select('allocation_type, category_name, allocation_pct')
      .eq('ticker', actualTicker),
    publicSupabase
      .from('etf_holdings')
      .select('holding_symbol, holding_name, allocation_pct')
      .eq('ticker', actualTicker)
      .order('allocation_pct', { ascending: false })
      .limit(10),
    publicSupabase
      .from('etf_prices')
      .select('date, open, high, low, close, yield_1w, yield_5w, yield_20w, yield_60w, yield_120w')
      .eq('ticker', actualTicker)
      .order('date', { ascending: false })
      .limit(5000),
  ]);

  return {
    etfList: etf,
    etfInfo: etfInfoRes.data || null,
    allocations: allocationsRes.data || [],
    holdings: holdingsRes.data || [],
    prices: pricesRes.data || [],
    isNotFound: false,
    actualTicker
  };
}

const getCachedEtfDetail = (ticker: string) => {
  const cleanTicker = ticker.trim().toUpperCase();
  return unstable_cache(
    () => fetchEtfDetailFromDb(cleanTicker),
    ['etf-detail-page-v4', cleanTicker],
    { revalidate: 3600, tags: [`etf-${cleanTicker}`] }
  )();
};

export default async function EtfDetailPage({ params, searchParams }: PageProps) {
  // 1. URL 매개변수 디코딩 및 티커 정제
  const { ticker: rawTicker } = await params;
  const { from } = (await searchParams) || {};
  const isFromMonthly = from === 'monthly';
  const tickerInput = decodeURIComponent(rawTicker || '').trim();

  // 2. 캐시된 ETF 상세 데이터 조회
  const { etfList, etfInfo: rawEtfInfo, allocations: rawAllocations, holdings: rawHoldings, prices: rawPrices, isNotFound, actualTicker } = await getCachedEtfDetail(tickerInput);

  // etf_list 정보가 없다면 유효하지 않은 티커이므로 404 처리
  if (isNotFound || !etfList) {
    return notFound();
  }

  const ticker = actualTicker;

  // 3. 로그인 세션 및 프리미엄 구독 상태 조회
  const user = await getSessionUser();
  const isLoggedIn = !!user;
  const isPremium = user?.membership_status === 'premium';
  const isSamplePublic = ticker.toUpperCase() === 'SPY';
  const canViewBasicContent = isLoggedIn || isSamplePublic;

  // 비회원에게는 상세 데이터를 서버에서 비워 HTML 소스/네트워크 우회 차단 (대표 샘플 SPY 제외)
  const etfInfo = canViewBasicContent ? rawEtfInfo : null;
  const allocations = canViewBasicContent ? rawAllocations : [];
  const holdings = canViewBasicContent ? rawHoldings : [];
  const prices = canViewBasicContent ? rawPrices : [];

  // 4. 성과 최근 지표 가공 (etf_prices의 최신 행)
  const latestPrice = prices.length > 0 ? prices[0] : null;
  const yield_1w = latestPrice ? Number(latestPrice.yield_1w) : null;
  const yield_5w = latestPrice ? Number(latestPrice.yield_5w) : null;
  const yield_20w = latestPrice ? Number(latestPrice.yield_20w) : null;
  const yield_60w = latestPrice ? Number(latestPrice.yield_60w) : null;
  const yield_120w = latestPrice ? Number(latestPrice.yield_120w) : null;

  // 5. Storage Public URL 획득 (캐시 버스팅 적용으로 브라우저 이전 캐시 방지)
  const cacheKey = new Date(etfList.updated_at || '1970-01-01').getTime();
  const reportUrl = isLoggedIn
    ? `${publicSupabase.storage.from('upload').getPublicUrl(`report-etf/${ticker}.pdf`).data.publicUrl}?t=${cacheKey}`
    : '';

  // 포맷 헬퍼 함수
  const formatNum = (val: number | string | null | undefined, suffix = '') => {
    if (val === null || val === undefined || isNaN(Number(val))) return '-';
    return Number(val).toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + suffix;
  };

  const formatPercent = (val: number | string | null | undefined) => formatNum(val, '%');

  // 레버리지/인버스 펀드 판별 (1X, None, 0 이외의 레버리지 배수)
  const rawLev = (etfList.leverage || '').trim();
  const isLeverage = !!rawLev && !['1X', 'NONE', 'NULL', '0', '1', '해당사항 없음'].includes(rawLev.toUpperCase());

  // 국내 상장 ETF 판별 (.KS, .KQ, 6자리 숫자 티커)
  const isDomestic = actualTicker.endsWith('.KS') || actualTicker.endsWith('.KQ') || /^\d{6}$/.test(actualTicker);

  // 펀드 핵심 평가지표 4종 유효값 존재 여부 (PER, PBR, 분배율, YTM)
  const hasValidMetrics = !!(
    (etfInfo?.pe_ratio !== null && etfInfo?.pe_ratio !== undefined && !isNaN(Number(etfInfo?.pe_ratio))) ||
    (etfInfo?.pb_ratio !== null && etfInfo?.pb_ratio !== undefined && !isNaN(Number(etfInfo?.pb_ratio))) ||
    (etfInfo?.distribution_yield !== null && etfInfo?.distribution_yield !== undefined && !isNaN(Number(etfInfo?.distribution_yield))) ||
    (etfInfo?.yield_to_maturity !== null && etfInfo?.yield_to_maturity !== undefined && !isNaN(Number(etfInfo?.yield_to_maturity)))
  );

  // 평가지표 박스 노출 여부: 레버리지나 국내상장이 아니고 유효 지표가 1개 이상 있을 때만 노출
  const showMetricsBox = !isLeverage && !isDomestic && hasValidMetrics;

  // 자산배분 파이차트 노출 여부: 레버리지 펀드는 파생/스왑 왜곡 방지를 위해 숨김 처리
  const showAllocations = !isLeverage && allocations.length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground font-sans">
      <Header initialUser={user} />
      <main className="grow pt-20">
        <div className="pt-8 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 mt-10">
          {/* 상단 네비게이션 및 타이틀 */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <BackToListButton
                fallbackUrl={isFromMonthly ? '/monthly' : '/etf'}
                label={isFromMonthly ? '월간 브리프로 복귀' : '목록으로 복귀'}
              />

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

            {/* 펀드명과 티커 박스 외부 배치 */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-2.5 py-1 text-xs font-extrabold bg-dark-surface text-white rounded-none uppercase tracking-wider">
                  {etfList.category || 'ETF'}
                </span>
                <span className="px-2.5 py-1 text-xs font-bold bg-white text-gray-700 border border-black/15 rounded-none tabular-nums">
                  레버리지: {etfList.leverage || '1X'}
                </span>
                {!isLeverage && (
                  <Link
                    href={`/simulator?ticker=${encodeURIComponent(ticker)}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold bg-brand-surface text-brand-dark border border-brand/40 hover:border-brand transition-colors whitespace-nowrap"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>시뮬레이터로 연습하기</span>
                  </Link>
                )}
              </div>
              <h1 className="text-lg sm:text-2xl font-black tracking-tight break-keep">
                {etfList.name}{' '}
                <span className="text-base sm:text-xl font-bold uppercase text-gray-600 whitespace-nowrap">
                  ({ticker})
                </span>
              </h1>
            </div>
          </div>

          {/* 3. ETF 대시보드 메인 영역 (회원 전용 조회, 대표 샘플 SPY는 비로그인 체험 공개) */}
          <div className="relative">
            {!canViewBasicContent && (
              <div className="absolute inset-0 z-20 flex items-start justify-center p-4 pt-6 sm:pt-10 bg-background/20 backdrop-blur-md overflow-hidden">
                <div className="w-full max-w-4xl mx-auto shadow-2xl">
                  <MemberPaywall
                    returnUrl={`/etf/${ticker}${isFromMonthly ? '?from=monthly' : ''}`}
                    title="ETF 정밀 분석 & X-Ray는 회원 전용입니다."
                    description="무료 회원가입 및 로그인 후 글로벌 ETF 분류체계, 국가/섹터 비중, 상위 10대 편입 종목 X-Ray, 120주 주가·수익률 차트를 모두 확인해 보세요."
                  />
                </div>
              </div>
            )}

            <div className={`space-y-8 transition-all duration-500 ${!canViewBasicContent ? 'blur-md pointer-events-none opacity-40 select-none' : ''}`}>

            {/* 분류체계 박스, 개요, 가치평가지표를 반응형 그리드로 배치 (지표 생략 시 개요 박스가 2단으로 와이드 확장) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">

              {/* 1단: ETF 분류 체계 박스 (컴팩트 폰트) */}
              <section className="lg:col-span-1 p-3.5 sm:p-5 rounded-none bg-white border border-black/10 shadow-xs flex flex-col justify-between relative overflow-hidden">
                <div className="absolute -right-20 -top-20 w-60 h-60 rounded-full bg-navy/20 blur-[60px] pointer-events-none" />
                <div>
                  <div className="text-[#000000]/60 text-xs uppercase tracking-wider mb-2">
                    <span>ETF 분류 체계</span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="p-2 rounded-none bg-[#F9F8F6]">
                      <span className="text-xs font-medium text-gray-500 block mb-0.5">대분류</span>
                      <span className="text-sm font-bold text-gray-900 truncate block">
                        {canViewBasicContent ? (etfList.category || '-') : '••••'}
                      </span>
                    </div>
                    <div className="p-2 rounded-none bg-[#F9F8F6]">
                      <span className="text-xs font-medium text-gray-500 block mb-0.5">중분류</span>
                      <span className="text-sm font-bold text-gray-900 truncate block">
                        {canViewBasicContent ? (etfList.report || '-') : '••••'}
                      </span>
                    </div>
                    <div className="p-2 rounded-none bg-[#F9F8F6]">
                      <span className="text-xs font-medium text-gray-500 block mb-0.5">세분류</span>
                      <span className="text-sm font-bold text-gray-900 truncate block">
                        {canViewBasicContent ? (etfList.focus2 || '-') : '••••'}
                      </span>
                    </div>
                    <div className="p-2 rounded-none bg-[#F9F8F6]">
                      <span className="text-xs font-medium text-gray-500 block mb-0.5">세세분류</span>
                      <span className="text-sm font-bold text-gray-900 truncate block">
                        {canViewBasicContent ? (etfList.focus3 || '-') : '••••'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-2.5 p-2 rounded-none bg-[#F9F8F6] flex flex-col justify-between gap-0.5">
                  <span className="text-xs font-medium text-gray-500">벤치마크 지수 (Index Tracked)</span>
                  <span className="text-sm font-bold text-gray-900 truncate">
                    {canViewBasicContent ? (etfList.index_tracked || '해당사항 없음') : '••••'}
                  </span>
                </div>
              </section>

              {/* 2단: 개요 (Description) - 평가지표 박스가 생략되면 lg:col-span-2로 와이드 확장 */}
              <div className={`${showMetricsBox ? 'lg:col-span-1' : 'lg:col-span-2'} p-3.5 sm:p-5 rounded-none bg-white border border-black/10 shadow-xs flex flex-col justify-between`}>
                <div>
                  <div className="text-[#000000]/60 text-xs uppercase tracking-wider mb-2">
                    <span>ETF 개요 및 투자 포인트</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold mb-2 select-none">펀드 분석 요약</h3>
                  <p className="text-gray-800 text-sm font-normal leading-relaxed whitespace-pre-line font-sans text-pretty break-keep">
                    {canViewBasicContent
                      ? (etfList.description || '이 펀드에 대한 상세 리서치 요약 정보가 아직 등록되지 않았습니다.')
                      : '무료 회원가입 및 로그인 후 이 ETF의 투자 전략, 편입 기준 및 핵심 투자 포인트를 확인하실 수 있습니다.'}
                  </p>
                </div>
              </div>

              {/* 3단: 핵심 평가지표 수치 (레버리지/국내상장이 아니고 지표가 존재할 때만 렌더링) */}
              {showMetricsBox && (
                <div className="lg:col-span-1 p-3.5 sm:p-5 rounded-none bg-white border border-black/10 shadow-xs space-y-3">
                  <div className="text-[#000000]/60 text-xs uppercase tracking-wider mb-1.5">
                    <span>펀드 핵심 평가지표</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold select-none">가치 평가 & 분배 지표</h3>

                  <div className="space-y-2 pt-1 tabular-nums">
                    <div className="flex items-center justify-between border-b border-black/10 pb-1.5">
                      <span className="text-xs sm:text-sm font-medium text-gray-500">PER (주가수익비율)</span>
                      <span className="text-xs sm:text-sm font-bold text-gray-900">
                        {formatNum(etfInfo?.pe_ratio)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-b border-black/10 pb-1.5">
                      <span className="text-xs sm:text-sm font-medium text-gray-500">PBR (주가순자산비율)</span>
                      <span className="text-xs sm:text-sm font-bold text-gray-900">
                        {formatNum(etfInfo?.pb_ratio)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-b border-black/10 pb-1.5">
                      <span className="text-xs sm:text-sm font-medium text-gray-500">분배율 (Distribution Yield)</span>
                      <span className="text-xs sm:text-sm font-bold text-gray-900">
                        {formatPercent(etfInfo?.distribution_yield)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs sm:text-sm font-medium text-gray-500">만기수익률 (YTM)</span>
                      <span className="text-xs sm:text-sm font-bold text-gray-900">
                        {formatPercent(etfInfo?.yield_to_maturity)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 리서치 보고서 PDF 다운로드 버튼 (비회원/무료회원은 클릭 시 프리미엄 안내 모달) */}
            <EtfPdfDownloadButton
              ticker={ticker}
              reportUrl={reportUrl}
              isPremium={isPremium}
              isLoggedIn={isLoggedIn}
              returnUrl={`/etf/${ticker}${isFromMonthly ? '?from=monthly' : ''}`}
            />

            {/* 1행: 자산 비중 분석 (국가별 비중, 섹터별 비중 솔리드 파이 차트 - 레버리지 펀드는 왜곡 방지를 위해 숨김) */}
            {showAllocations && (
              <section className="pt-2">
                <EtfAllocationCharts
                  allocations={allocations}
                  source="yfinance"
                />
              </section>
            )}

            {/* 2행: 보유 비중 상위 10종목 (가로 전체 Full Width 독립 배치, 좌우 여백 최소화, 순위 열 제거, 비중 버그 수정) */}
            <section className="pt-2">
              <div className="p-3.5 sm:p-5 rounded-none bg-white border border-black/10 shadow-xs space-y-3 w-full">
                <div className="flex items-center justify-between pb-2 border-b border-black/10">
                  <h3 className="text-base sm:text-lg font-bold tracking-tight select-none">
                    보유 비중 상위 10종목
                  </h3>
                  <span className="text-xs text-gray-500 select-none">
                    기준: 순자산 대비 편입 비중
                  </span>
                </div>

                {holdings.length === 0 ? (
                  <div className="flex items-center justify-center h-24 text-gray-400 text-sm font-medium">
                    보유종목 편입 정보가 없습니다.
                  </div>
                ) : (
                  <div className="rounded-none bg-[#F9F8F6] border border-black/5 overflow-hidden">
                    <table className="w-full table-fixed text-left border-collapse">
                      <thead>
                        <tr className="bg-dark-surface text-white select-none">
                          <th className="py-2 px-2.5 text-xs sm:text-sm font-bold text-white">종목명</th>
                          <th className="py-2 px-2.5 text-right text-xs sm:text-sm font-bold text-white w-20 sm:w-24">비중</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/10 text-gray-900">
                        {holdings.map((h: { holding_name?: string; holding_symbol?: string; allocation_pct?: number | string | null; holding_pct?: number | string | null }, idx: number) => {
                          const weightVal = h.allocation_pct ?? h.holding_pct;
                          return (
                            <tr
                              key={idx}
                              className="hover:bg-black/5 transition-colors cursor-pointer"
                            >
                              <td className="py-2 px-2.5 text-xs sm:text-sm font-semibold text-gray-900 truncate" title={h.holding_name}>
                                {h.holding_name || '-'}
                              </td>
                              <td className="py-2 px-2.5 text-right text-xs sm:text-sm font-bold text-gray-900 whitespace-nowrap tabular-nums">
                                {formatPercent(weightVal)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="text-right text-[10px] text-gray-400 font-mono select-none">
                  source: yfinance
                </div>
              </div>
            </section>


            {/* 주가 추이 및 수익률 성과 지표 반응형 그리드 배치 (웹: 가로, 앱: 세로) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <AssetCandleChart
                prices={prices}
                source="yfinance"
              />
              <PerformanceChart
                yield_1w={yield_1w}
                yield_5w={yield_5w}
                yield_20w={yield_20w}
                yield_60w={yield_60w}
                yield_120w={yield_120w}
                source="yfinance"
                assetType="etf"
              />
            </div>

            {/* 인스타그램 월·토 릴스 연계 FAQ 아코디언 & FAQPage 스키마 */}
            <TickerFaqAccordion
              ticker={actualTicker}
              name={etfList?.name_en || etfList?.name_ko}
              isEtf={true}
            />

            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Compass,
  Shield,
  Layers,
  ArrowRight,
  ArrowLeft,
  MessageCircle,
  Calendar,
  Sparkles,
} from 'lucide-react';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PortfolioPieChart from '@/components/PortfolioPieChart';
import PrintButton from '@/components/PrintButton';
import { getSessionUser } from '@/app/actions/auth';
import { supabase as publicSupabase } from '@/lib/supabase';
import { PB_MODEL_PORTFOLIO } from '@/config/portfolio';
import { getMonthlyBrief } from '@/lib/monthly-brief';
import { SITE_CONFIG } from '@/config/site';

export async function generateMetadata(): Promise<Metadata> {
  const brief = getMonthlyBrief();
  return {
    title: `${brief.title} | ${brief.edition}`,
    description: `${brief.edition} - ${brief.headline}`,
    openGraph: {
      title: `${brief.title} | ${brief.edition}`,
      description: brief.headline,
      url: 'https://yourpb.vercel.app/monthly',
      siteName: '당신의 피비',
      images: [
        {
          url: '/icon-512x512.png',
          width: 512,
          height: 512,
          alt: '당신의 피비 월간 브리프',
        },
      ],
      locale: 'ko_KR',
      type: 'article',
    },
  };
}

import { unstable_cache } from 'next/cache';

const getCachedMonthlyData = unstable_cache(
  async () => {
    const activeEtfTickers = PB_MODEL_PORTFOLIO.map((p) => p.ticker).filter(Boolean);

    const [etfListRes, pricesRes] = await Promise.all([
      publicSupabase
        .from('etf_list')
        .select('ticker, name, category, report, leverage, description')
        .in('ticker', activeEtfTickers),
      publicSupabase
        .from('etf_prices')
        .select('ticker, date, close, yield_1w, yield_5w, yield_20w')
        .in('ticker', activeEtfTickers)
        .order('date', { ascending: false }),
    ]);

    const priceMap: Record<string, { ticker: string; date: string; close: number; yield_1w: number; yield_5w: number; yield_20w: number }> = {};
    if (pricesRes.data) {
      pricesRes.data.forEach((p) => {
        // ticker별 가장 최근 날짜의 레코드 1건만 최초 매핑
        if (!priceMap[p.ticker]) {
          priceMap[p.ticker] = p;
        }
      });
    }

    const etfMap: Record<string, { ticker: string; name: string; category: string; report: string; leverage: number; description: string }> = {};
    if (etfListRes.data) {
      etfListRes.data.forEach((e) => {
        etfMap[e.ticker] = e;
      });
    }

    const featuredEtfs = PB_MODEL_PORTFOLIO.filter((p) => p.ticker).map((p) => {
      const etf = etfMap[p.ticker] || {};
      const price = priceMap[p.ticker] || {};
      return {
        type: p.type,
        pct: p.pct,
        color: p.color,
        ticker: p.ticker,
        name: etf.name || p.name,
        category: etf.category || p.type,
        leverage: etf.leverage || null,
        yield_1w: price.yield_1w !== undefined && price.yield_1w !== null ? Number(price.yield_1w) : null,
        yield_5w: price.yield_5w !== undefined && price.yield_5w !== null ? Number(price.yield_5w) : null,
        description: etf.description || '',
      };
    });

    return { featuredEtfs };
  },
  ['monthly-page-etf-data-v2'],
  { revalidate: 3600, tags: ['monthly-brief'] }
);

export default async function MonthlyBriefPage() {
  const user = await getSessionUser();
  const brief = getMonthlyBrief();

  const { featuredEtfs } = await getCachedMonthlyData();

  const formatYield = (val: number | null) => {
    if (val === null || val === undefined) return '-';
    return `${val > 0 ? '+' : ''}${val.toFixed(1)}%`;
  };

  const getYieldColor = (val: number | null) => {
    if (val === null || val === undefined || val === 0) return 'text-gray-500';
    return val > 0 ? 'text-[#007C1F] font-bold' : 'text-[#D60016] font-bold';
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground font-sans selection:bg-black selection:text-white print:bg-white print:text-black">
      {/* ============================================================ */}
      {/* 인쇄 전용 정밀 스타일 시트 (A4 딱 2페이지 완성 규격) */}
      {/* ============================================================ */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @page {
              size: A4 portrait;
              margin: 12mm 15mm;
            }
            @media print {
              html, body {
                background: #ffffff !important;
                color: #000000 !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              .print-page-1 {
                page-break-after: always !important;
                break-after: page !important;
                min-height: 96vh !important;
                display: flex !important;
                flex-direction: column !important;
                justify-content: space-between !important;
              }
              .print-page-2 {
                page-break-before: always !important;
                break-before: page !important;
                min-height: 96vh !important;
                display: flex !important;
                flex-direction: column !important;
                justify-content: space-between !important;
              }
            }
          `,
        }}
      />

      <div className="print:hidden">
        <Header initialUser={user} />
      </div>

      <main className="grow pt-24 pb-20 print:pt-0 print:pb-0 print:m-0">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 print:max-w-full print:p-0 print:space-y-0">
          
          {/* 웹 전용 상단 뒤로가기 링크 */}
          <div className="print:hidden">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold text-gray-700 hover:text-black bg-white hover:bg-gray-50 border border-black/20 hover:border-black px-4 py-2 transition-all shadow-xs group cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              <span>당신의 피비 홈으로 돌아가기</span>
            </Link>
          </div>

          {/* ============================================================ */}
          {/* [PAGE 1] 헤더 + 1섹션: 월간 금융시장 시황 총평 (A4 1장 꽉 채움) */}
          {/* ============================================================ */}
          <div className="print-page-1 space-y-8 print:space-y-0">
            <div>
              {/* 1. 상단 타이틀 배너 & 호수 */}
              <header className="space-y-6 text-left pt-2 print:pt-0 print:space-y-2.5">
                {/* 인쇄 전용 기관용 블랙 마스트헤드 바 (브로셔 디자인 통일) */}
                <div className="hidden print:flex bg-[#111111] px-4 py-1.5 items-center justify-between">
                  <span className="text-[9px] font-extrabold tracking-[0.14em] text-[#EA580C] uppercase">
                    MONTHLY ASSET ALLOCATION BRIEF
                  </span>
                  <span className="text-[9px] font-bold text-white/80">
                    https://yourpb.vercel.app
                  </span>
                </div>

                {/* 웹 전용 헤더 바 */}
                <div className="flex print:hidden flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#000000] pb-4">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest px-3 py-1 bg-[#111111] text-white shrink-0">
                      <Compass className="w-3.5 h-3.5 text-[#EA580C]" />
                      월간 자산배분 브리프
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 shrink-0">
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-700 whitespace-nowrap">
                      <Calendar className="w-3.5 h-3.5 text-black shrink-0" />
                      <span>발행일: {brief.published_date}</span>
                      <span className="text-gray-300">|</span>
                      <span className="text-black font-extrabold">{brief.edition}</span>
                    </div>
                    <PrintButton />
                  </div>
                </div>

                <div className="space-y-2 print:space-y-0.5 print:border-b-2 print:border-[#EA580C] print:pb-2">
                  <h1 className="ui-section-heading w-full text-xl sm:text-2xl print:text-[22px] print:font-black font-extrabold tracking-tight leading-tight select-none print:text-[#111111]">
                    {brief.title}
                  </h1>
                  <p className="text-sm sm:text-base print:text-[11px] font-bold text-gray-500 print:text-[#EA580C]">
                    {brief.edition} 정기 자산배분 전략 및 글로벌 거시경제 나침반
                  </p>
                </div>

                {/* 인쇄 전용 메타데이터 스트립 */}
                <div className="hidden print:flex items-center justify-between bg-[#F9FAFB] border border-[#E5E7EB] px-3 py-1.5 text-[9.5px] text-[#374151]">
                  <span>공식 웹사이트: <strong className="text-[#111111]">https://yourpb.vercel.app</strong></span>
                  <span>발행 호수: <strong className="text-[#111111]">{brief.edition}</strong></span>
                  <span>발행일: <strong className="text-[#111111]">{brief.published_date}</strong></span>
                </div>

                {/* 핵심 헤드라인 콜아웃 박스 */}
                <div className="p-5 sm:p-6 print:p-3 bg-box-bg print:bg-[#FFF7ED] border border-t-[#000000] border-b-[#000000] border-l-white border-r-white print:border-[#E5E7EB] print:border-l-4 print:border-l-[#EA580C] shadow-xs print:shadow-none space-y-2 print:space-y-1">
                  <span className="text-[11px] print:text-[9.5px] font-extrabold text-gray-400 print:text-[#9A3412] uppercase tracking-wider block">
                    한줄 시장 테마
                  </span>
                  <p className="text-base sm:text-lg print:text-[12.5px] font-black text-gray-900 print:text-[#111111] leading-snug">
                    &ldquo;{brief.headline}&rdquo;
                  </p>
                </div>
              </header>

              {/* 2. 섹션 1: 월간 금융시장 시황 총평 (4단 프레임워크) */}
              <section className="space-y-6 print:space-y-2.5 mt-8 sm:mt-10 print:mt-4">
                <div className="ui-section-heading flex items-center gap-2.5 print:border-b print:border-[#111111] print:pb-1">
                  <span className="w-6 h-6 print:w-5 print:h-5 rounded-full bg-black text-white text-xs print:text-[10px] font-bold flex items-center justify-center print:hidden">
                    1
                  </span>
                  <h2 className="text-lg sm:text-xl print:text-[13px] print:text-[#111111] font-extrabold tracking-tight">
                    <span className="hidden print:inline text-[#EA580C] mr-1.5">01</span>
                    월간 금융시장 시황 총평
                  </h2>
                </div>

                <div className="space-y-4 print:space-y-2">
                  {/* 1) 매크로 경기 & 물가 */}
                  <article className="p-5 print:p-3 bg-white border border-[#000000] print:border-[#E5E7EB] rounded-none shadow-xs print:shadow-none space-y-2 print:space-y-1">
                    <div className="flex items-center gap-2 text-sm print:text-[11px] font-extrabold text-[#111111]">
                      <span className="w-2 h-2 rounded-full bg-blue-primary print:hidden" />
                      <h3>글로벌 매크로 &amp; 경기/물가 사이클 진단</h3>
                    </div>
                    <p className="text-sm sm:text-base print:text-[10px] text-gray-700 print:text-[#374151] leading-relaxed print:leading-[1.58] font-normal whitespace-pre-line pl-4 print:pl-2.5 border-l-2 border-blue-primary/30 print:border-[#E5E7EB]">
                      {brief.sections.macro}
                    </p>
                  </article>

                  {/* 2) 금리 & 유동성 리스크 */}
                  <article className="p-5 print:p-3 bg-white border border-[#000000] print:border-[#E5E7EB] rounded-none shadow-xs print:shadow-none space-y-2 print:space-y-1">
                    <div className="flex items-center gap-2 text-sm print:text-[11px] font-extrabold text-[#111111]">
                      <span className="w-2 h-2 rounded-full bg-[#EA580C] print:hidden" />
                      <h3>금리·유동성 및 금융시장 리스크 지형</h3>
                    </div>
                    <p className="text-sm sm:text-base print:text-[10px] text-gray-700 print:text-[#374151] leading-relaxed print:leading-[1.58] font-normal whitespace-pre-line print:pl-2.5 print:border-l-2 print:border-[#EA580C]/40">
                      {brief.sections.liquidity}
                    </p>
                  </article>

                  {/* 3) 자산군 및 주식 모멘텀 */}
                  <article className="p-5 print:p-3 bg-white border border-[#000000] print:border-[#E5E7EB] rounded-none shadow-xs print:shadow-none space-y-2 print:space-y-1">
                    <div className="flex items-center gap-2 text-sm print:text-[11px] font-extrabold text-[#111111]">
                      <span className="w-2 h-2 rounded-full bg-coral print:hidden" />
                      <h3>자산군 및 주식·섹터·테마 모멘텀</h3>
                    </div>
                    <p className="text-sm sm:text-base print:text-[10px] text-gray-700 print:text-[#374151] leading-relaxed print:leading-[1.58] font-normal whitespace-pre-line pl-4 print:pl-2.5 border-l-2 border-coral/30 print:border-[#E5E7EB]">
                      {brief.sections.momentum}
                    </p>
                  </article>

                  {/* 4) 이달의 자산배분 전략 총평 */}
                  <article className="p-5 print:p-3 bg-box-bg print:bg-[#FFF7ED] border border-[#000000] print:border-[#E5E7EB] print:border-l-4 print:border-l-[#EA580C] rounded-none shadow-xs print:shadow-none space-y-2 print:space-y-1">
                    <div className="flex items-center gap-2 text-sm print:text-[11px] font-extrabold text-[#111111] print:text-[#9A3412]">
                      <span className="w-2 h-2 rounded-full bg-green-accent print:hidden" />
                      <h3>이달의 당신의 피비 자산배분 전략 총평</h3>
                    </div>
                    <p className="text-sm sm:text-base print:text-[10px] text-gray-900 print:text-[#111111] font-semibold leading-relaxed print:leading-[1.58] whitespace-pre-line pl-4 print:pl-0 border-l-2 border-green-accent print:border-0">
                      {brief.sections.strategy}
                    </p>
                  </article>
                </div>
              </section>
            </div>

            {/* 1페이지 하단 인쇄 푸터 */}
            <div className="hidden print:flex items-center justify-between pt-2 border-t border-[#E5E7EB] text-[8.5px] text-[#6B7280]">
              <span>당신의 피비 (https://yourpb.vercel.app)  |  월간 자산배분 브리프 - {brief.edition}</span>
              <span className="font-bold text-[#374151]">Page 1 / 2</span>
            </div>
          </div>

          {/* ============================================================ */}
          {/* [PAGE 2] 2섹션: 당신의 피비 추천 포트폴리오 (A4 2장째 꽉 채움) */}
          {/* ============================================================ */}
          <div className="print-page-2 space-y-8 print:space-y-0 print:pt-0">
            <div className="space-y-6 print:space-y-4">
              
              {/* 2페이지 상단 기관용 블랙 마스트헤드 바 */}
              <div className="hidden print:flex bg-[#111111] px-4 py-1.5 items-center justify-between">
                <span className="text-[9px] font-extrabold tracking-[0.14em] text-[#EA580C] uppercase">
                  MODEL PORTFOLIO ALLOCATION | {brief.edition}
                </span>
                <span className="text-[9px] font-bold text-white/80">
                  {brief.published_date} 기준
                </span>
              </div>

              {/* 섹션 2 타이틀 */}
              <div className="ui-section-heading flex items-center gap-2.5 print:border-b-2 print:border-[#EA580C] print:pb-1.5">
                <span className="w-6 h-6 print:w-5 print:h-5 rounded-full bg-black text-white text-xs print:text-[10px] font-bold flex items-center justify-center print:hidden">
                  2
                </span>
                <h2 className="text-lg sm:text-xl print:text-[16px] print:font-black print:text-[#111111] font-extrabold tracking-tight">
                  <span className="hidden print:inline text-[#EA580C] mr-1.5">02</span>
                  당신의 피비 추천 포트폴리오 비중
                </h2>
              </div>

              {/* 포트폴리오 메인 대시보드 (차트 + 비중 표) - 웹 및 인쇄 모두 좌측 차트, 우측 비중 카드 배치 */}
              <div className="grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-6 print:gap-4 items-center p-6 print:p-3.5 bg-white border border-[#000000] print:border-[#E5E7EB] rounded-none shadow-xs print:shadow-none">
                {/* 원형 차트 (좌측 5컬럼) */}
                <div className="col-span-1 md:col-span-5 print:col-span-5 flex items-center justify-center p-2 print:p-0">
                  <PortfolioPieChart data={PB_MODEL_PORTFOLIO} />
                </div>

                {/* 비중 리스트 (우측 7컬럼 - 웹사이트 카드 스태킹 디자인 적용) */}
                <div className="col-span-1 md:col-span-7 print:col-span-7 flex flex-col gap-3 print:gap-1.5">
                  {PB_MODEL_PORTFOLIO.map((row) => {
                    const isZero = row.pct === 0;
                    return (
                      <div
                        key={row.type}
                        className={`flex flex-col sm:flex-row print:flex-row sm:items-center print:items-center justify-between p-3.5 print:p-1.5 bg-white border border-[#000000] print:border-[#E5E7EB] rounded-none gap-2 sm:gap-3 print:gap-1.5 transition-all duration-200 ${
                          isZero ? 'opacity-30 bg-gray-50' : 'hover:bg-gray-50'
                        }`}
                      >
                        {/* 1행(모바일) / 좌측(데스크톱·인쇄): 컬러칩 + 자산 유형 + 구분선 + 자산 설명 */}
                        <div className="flex items-center gap-2.5 print:gap-1.5 text-sm sm:text-base print:text-[11px] font-bold text-[#000000] min-w-0">
                          <span
                            className="w-3.5 h-3.5 print:w-2.5 print:h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: row.color }}
                          />
                          <span className="min-w-8 print:min-w-6 shrink-0">{row.type}</span>
                          <span className="text-gray-300 font-normal shrink-0">|</span>
                          <span className="text-xs sm:text-sm print:text-[10.5px] font-semibold text-[#000000] truncate">
                            {row.name}
                          </span>
                        </div>

                        {/* 2행(모바일) / 우측(데스크톱·인쇄): 티커 링크/뱃지 + 비중 퍼센트 */}
                        <div className="flex items-center justify-between sm:justify-end print:justify-end gap-3 print:gap-1.5 shrink-0 border-t border-gray-100 sm:border-0 print:border-0 pt-2 sm:pt-0 print:pt-0">
                          {row.ticker ? (
                            <Link
                              href={`/etf/${row.ticker}?from=monthly`}
                              className="px-2 py-0.5 print:px-1.5 print:py-0 border border-black text-[#000000] text-xs print:text-[9.5px] font-bold font-mono rounded-none hover:bg-black hover:text-white transition-colors"
                            >
                              {row.ticker}
                            </Link>
                          ) : (
                            <span className="text-[10px] print:text-[8.5px] text-[#000000]/30 select-none uppercase tracking-wider">
                              no ticker
                            </span>
                          )}
                          <span className="text-base sm:text-lg print:text-[13px] font-extrabold font-mono text-[#000000] min-w-10 print:min-w-7 text-right">
                            {row.pct}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 포트폴리오 핵심 설계 원칙 콜아웃 박스 (PB_MODEL_PORTFOLIO 자동 연동) */}
              {(() => {
                const formatShieldSummary = (rows: typeof PB_MODEL_PORTFOLIO) => {
                  const active = rows.filter((r) => r.pct > 0);
                  if (active.length === 0) return '편입 없음 0%';
                  return active.map((r) => `${r.ticker || r.type} ${r.pct}%`).join(' + ');
                };

                const coreRows = PB_MODEL_PORTFOLIO.filter((r) => r.type.startsWith('시장'));
                const satelliteRows = PB_MODEL_PORTFOLIO.filter(
                  (r) => r.type.startsWith('섹터') || r.type.startsWith('테마')
                );
                const safeRows = PB_MODEL_PORTFOLIO.filter(
                  (r) =>
                    r.type.startsWith('채권') ||
                    r.type.startsWith('대체') ||
                    r.type.startsWith('현금')
                );

                const shields = [
                  {
                    title: `1. 핵심 자산 (${formatShieldSummary(coreRows)})`,
                    desc: '글로벌 및 국내 대표 시장 지수 ETF를 중심으로 포트폴리오의 장기 성장 기반을 구축합니다.',
                  },
                  {
                    title: `2. 위성 자산 (${formatShieldSummary(satelliteRows)})`,
                    desc: '매크로 국면과 산업 사이클에 따라 유망 섹터·테마 ETF의 비중을 탄력적으로 조절합니다.',
                  },
                  {
                    title: `3. 안전 자산 (${formatShieldSummary(safeRows)})`,
                    desc: '채권·대체 헤지 자산과 현금 유동성 버퍼로 시장 변동성과 하방 위험에 선제 대응합니다.',
                  },
                ];

                return (
                  <div className="p-5 print:p-3 bg-box-bg print:bg-[#FFF7ED] border border-[#000000] print:border-[#E5E7EB] print:border-l-4 print:border-l-[#EA580C] rounded-none space-y-3 print:space-y-1.5">
                    <div className="flex items-center gap-2 text-sm print:text-[11px] font-extrabold text-gray-900 print:text-[#9A3412]">
                      <Shield className="w-4 h-4 print:w-3.5 print:h-3.5 text-black print:text-[#EA580C] shrink-0" />
                      <h3>당신의 피비 3단 방패 자산배분 설계 원칙</h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 print:grid-cols-3 gap-3 print:gap-2 text-xs print:text-[9.5px] text-gray-800">
                      {shields.map((item) => (
                        <div
                          key={item.title}
                          className="p-3 print:p-2 bg-white border border-gray-300 print:border-[#E5E7EB] space-y-1 print:space-y-0.5"
                        >
                          <strong className="block text-black print:text-[#111111] font-extrabold break-keep">
                            {item.title}
                          </strong>
                          <p className="text-gray-600 print:text-[#374151] leading-snug break-keep">
                            {item.desc}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

            </div>

            {/* 2페이지 하단 공식 리서치 서명 푸터 */}
            <div className="hidden print:flex items-center justify-between pt-2.5 border-t-2 border-[#EA580C] mt-auto">
              <div className="flex flex-col gap-1 text-[#374151]">
                {/* 1행: 상호 및 서비스 */}
                <div className="flex items-center gap-2 font-black text-[#111111] text-[11px]">
                  <span>당신의 피비</span>
                  <span className="text-[#D1D5DB] font-normal">|</span>
                  <span className="text-[#9A3412]">글로벌 ETF 자산배분 플랫폼</span>
                </div>

                {/* 2행: 웹사이트, 문의처, 고객센터 번호 */}
                <div className="flex items-center gap-2 text-[9.5px] font-semibold text-[#374151]">
                  <span>웹사이트: {SITE_CONFIG.siteUrl}</span>
                  <span className="text-[#D1D5DB] font-normal">|</span>
                  <span>문의: {SITE_CONFIG.email}</span>
                  <span className="text-[#D1D5DB] font-normal">|</span>
                  <span>고객센터: {SITE_CONFIG.phone}</span>
                </div>

                {/* 면책 조항 및 페이지 번호 */}
                <div className="flex items-center gap-2 text-[8.5px] text-[#6B7280] pt-0.5">
                  <span>본 자료는 투자 판단을 위한 참고용 브리프이며, 최종 투자 판단과 손익에 대한 책임은 투자자 본인에게 있습니다.</span>
                  <span className="text-[#D1D5DB]">|</span>
                  <span className="font-bold text-[#374151]">Page 2 / 2</span>
                </div>
              </div>

              {/* 우측 QR 코드 (당신의피비.png 인라인 임베딩) */}
              <div className="flex flex-col items-center justify-center shrink-0 pl-3 border-l border-[#E5E7EB]">
                <div className="relative w-11 h-11 bg-white p-0.5 border border-gray-400 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAASwAAAEsAQMAAABDsxw2AAAABlBMVEX///8AAABVwtN+AAAACXBIWXMAAA7EAAAOxAGVKw4bAAABaklEQVRoge3a2w3DIAwFUDNBRmDUrMoImSBu8Cug9PWJpWuhqhWnX47B0BL9Fzt7HP3j9cqt2IhoYGuww7LWgQyqJ1UWqTMFLB3TvHP4a9aYZL+BJWb2pscpGQdLz2hjSz+Vb08I2PLMqlj8JXveq6Y+vgKWirGHb7s/Oy6wxdkUPe/stUwfA2xttkfeJfoqXfWtFLUOsISsz25e0T3pknoBYPnY0BUT6cGnTHmvPHVcYOsza584emPfc6ObKmC5mM1KLVtFs/ROVepcGyqwNdgunyybeq6JJfe5n4KlYHF1H7uqFqmmnu8lGiwXU+BnGX0ARDWaribAsrDNuiNbn++8cxxUwRKxMXSJjhK2BvgRYIuz3ZPMw6Hmvh6cWymwHOyY8k403DlQiccALBezjPu412eeVnKwlCxuHuppf3UwDJaY9ddGcXo1DJaNxRJtY9xw+Xzz0znY4ow9Dt95K9sxp/oUWCr2X7wAQAsTl4xPXjEAAAAASUVORK5CYII="
                    alt="당신의 피비 QR코드"
                    className="w-full h-full object-contain"
                    width={40}
                    height={40}
                  />
                </div>
                <span className="text-[7.5px] font-bold text-gray-600 mt-0.5 tracking-tighter">모바일 바로가기</span>
              </div>
            </div>
          </div>

          {/* ============================================================ */}
          {/* [WEB ONLY] 섹션 3: 이달의 편입 ETF (웹 전용) */}
          {/* ============================================================ */}
          <section className="print:hidden space-y-6">
            <div className="flex items-center justify-between border-b border-[#000000] pb-3">
              <div className="ui-section-heading flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-black text-white text-xs font-bold flex items-center justify-center">
                  3
                </span>
                <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
                  이달의 핵심 편입 ETF
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredEtfs.map((item) => {
                const accentClass =
                  item.category === '시장'
                    ? 'bg-blue-primary'
                    : item.category === '섹터'
                    ? 'bg-red-accent'
                    : item.category === '채권'
                    ? 'bg-green-accent'
                    : item.category === '대체'
                    ? 'bg-navy'
                    : 'bg-brand';

                return (
                  <div
                    key={item.ticker}
                    className="flex flex-col justify-between bg-white border border-black rounded-none shadow-xs hover:border-brand hover:shadow-md transition-all group overflow-hidden"
                  >
                    <div>
                      {/* 상단 카테고리 포인트 라인 */}
                      <div className={`h-1.5 w-full ${accentClass}`} />

                      {/* 정보 영역 */}
                      <div className="p-5 space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2 py-0.5 text-xs font-extrabold bg-dark-surface text-white whitespace-nowrap">
                            {item.type} {item.pct}%
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-gray-600 bg-canvas border border-black/10 px-1.5 py-0.5 whitespace-nowrap">
                              {item.category}
                            </span>
                            {item.leverage && (
                              <span className="text-[10px] px-1.5 py-0.5 bg-red-accent text-white font-bold whitespace-nowrap">
                                {item.leverage}
                              </span>
                            )}
                          </div>
                        </div>

                        <Link href={`/etf/${item.ticker}?from=monthly`} className="block space-y-1">
                          <span className="text-xl font-black font-mono tracking-tight text-body-dark group-hover:text-brand-dark transition-colors block">
                            {item.ticker}
                          </span>
                          <h3 className="text-sm font-bold text-gray-800 leading-snug break-keep line-clamp-2 min-h-[2.6em]">
                            {item.name}
                          </h3>
                        </Link>

                        {/* 최근 수익률 지표 */}
                        <div className="grid grid-cols-2 gap-2 p-2.5 bg-box-bg text-xs border border-gray-200">
                          <div>
                            <span className="text-gray-500 text-[11px] block">1주 수익률</span>
                            <span className={getYieldColor(item.yield_1w)}>
                              {formatYield(item.yield_1w)}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-500 text-[11px] block">5주 수익률</span>
                            <span className={getYieldColor(item.yield_5w)}>
                              {formatYield(item.yield_5w)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 상세 리포트 열람 버튼 */}
                    <div className="p-4 pt-0">
                      <Link
                        href={`/etf/${item.ticker}?from=monthly`}
                        className="w-full py-2.5 px-3 bg-black hover:bg-gray-900 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs"
                      >
                        <span>정밀 리포트 분석 열람</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-[11px] text-gray-500 text-center font-medium">
              💡 편입 ETF의 실시간 보유종목 비중과 2페이지 정밀 PDF 리포트는 당신의 피비 플랫폼에서 열람하실 수 있습니다.
            </p>
          </section>

          {/* ============================================================ */}
          {/* [WEB ONLY] 섹션 4: Contact Us & 1:1 자산관리 상담 (웹 전용) */}
          {/* ============================================================ */}
          <section className="print:hidden p-6 sm:p-8 bg-[#000000] text-white rounded-none space-y-6 shadow-xl">
            <div className="space-y-2 text-center sm:text-left">
              <span className="text-xs font-bold text-[#EA580C] uppercase tracking-widest flex items-center justify-center sm:justify-start gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                당신의 피비 VIP 자산관리
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                나만의 맞춤형 자산배분 솔루션이 필요하신가요?
              </h2>
              <p className="text-xs sm:text-sm text-gray-300 leading-relaxed max-w-2xl font-normal">
                글로벌 거시경제 지형과 ETF 자산배분 모델을 기반으로 고객님의 투자 성향에 최적화된 포트폴리오를 설계해 드립니다.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <Link
                href="/support"
                className="w-full sm:w-auto px-6 py-3.5 bg-[#EA580C] hover:bg-[#c2410c] text-white font-extrabold text-sm flex items-center justify-center gap-2 rounded-none transition-all shadow-md cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>1:1 상담 및 문의하기</span>
              </Link>
              <Link
                href="/etf"
                className="w-full sm:w-auto px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold text-sm flex items-center justify-center gap-2 rounded-none border border-white/20 transition-all cursor-pointer"
              >
                <Layers className="w-4 h-4" />
                <span>전체 ETF 유니버스 둘러보기</span>
              </Link>
            </div>
          </section>

        </div>
      </main>

      <div className="print:hidden">
        <Footer />
      </div>
    </div>
  );
}

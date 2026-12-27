import React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { ArrowRight } from 'lucide-react';
import PortfolioPieChart from '@/components/PortfolioPieChart';
import HomeQuickGuide from '@/components/HomeQuickGuide';
import { PB_MODEL_PORTFOLIO } from '@/config/portfolio';
import { getMonthlyBrief } from '@/lib/monthly-brief';

const PortfolioHistoryTimeline = dynamic(() => import('@/components/PortfolioHistoryTimeline'), {
  loading: () => (
    <div className="p-6 bg-white border border-black/10 shadow-xs animate-pulse">
      <div className="h-6 w-56 bg-black/10 mb-4" />
      <div className="h-20 bg-black/5" />
    </div>
  ),
});

export default async function Home() {
  const portfolioData = PB_MODEL_PORTFOLIO;
  const activePortfolio = portfolioData.filter((row) => row.pct > 0);
  const brief = getMonthlyBrief();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-12 space-y-12 sm:space-y-14">

      {/* 0. Split Editorial Hero (첫 화면: 가치 제안 + 실시간 모델 포트폴리오) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center border-b border-black/10 pb-10 sm:pb-12">
        {/* 좌측: 핵심 가치 제안 & 액션 버튼 */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="ui-badge-brand font-mono">
              {brief.edition} 모델 포트폴리오
            </span>
            <span className="text-xs font-semibold text-gray-500 whitespace-nowrap">
              당신의 피비
            </span>
          </div>

          <div className="space-y-3">
            <h1 className="ui-section-heading text-xl sm:text-2xl font-extrabold tracking-tight leading-snug break-keep">
              글로벌 ETF와 우량주를 투시하는 나만의 전담 피비
            </h1>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed break-keep max-w-2xl">
              25년 제도권 운용 철학과 HRP 분산 모델로 매달 거시 국면에 맞춘 추천 포트폴리오 비중과 1,300여 개 자산 리서치를 제공합니다.
            </p>
          </div>

          {/* 액션 버튼 (모바일 1열 Full-Width 수직 스택, 최소 44px 터치 타깃) */}
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <Link
              href="/etf"
              className="ui-btn-primary w-full sm:w-auto min-h-[44px] px-6 py-3 text-sm"
            >
              <span>글로벌 ETF 투시하기</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/monthly"
              className="ui-btn-outline w-full sm:w-auto min-h-[44px] px-6 py-3 text-sm"
            >
              <span>월간 전략 전문 보기</span>
            </Link>
          </div>

          {/* 핵심 신뢰 팩트 3열 (불릿·장식 아이콘 배제) */}
          <div className="grid grid-cols-3 gap-4 pt-5 border-t border-black/10 max-w-lg">
            <div>
              <p className="text-base sm:text-lg font-extrabold font-mono tabular-nums text-gray-900">
                308종
              </p>
              <p className="text-xs text-gray-500 mt-0.5 break-keep">글로벌 ETF 엑스레이</p>
            </div>
            <div>
              <p className="text-base sm:text-lg font-extrabold font-mono tabular-nums text-gray-900">
                1,024종
              </p>
              <p className="text-xs text-gray-500 mt-0.5 break-keep">한·미 우량주 리서치</p>
            </div>
            <div>
              <p className="text-base sm:text-lg font-extrabold font-mono tabular-nums text-gray-900">
                25년+
              </p>
              <p className="text-xs text-gray-500 mt-0.5 break-keep">제도권 운용 경력</p>
            </div>
          </div>
        </div>

        {/* 우측: 실시간 모델 포트폴리오 파이차트 카드 */}
        <div className="lg:col-span-5">
          <div className="ui-card-accent p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-black/10 pb-3">
              <h3 className="text-base sm:text-lg font-bold tracking-tight break-keep">
                이달의 모델 포트폴리오
              </h3>
              <Link
                href="/macro"
                className="text-xs font-bold text-brand-dark hover:text-brand transition-colors whitespace-nowrap"
              >
                거시 국면 보기
              </Link>
            </div>

            <div className="flex items-center justify-center py-1">
              <div className="w-full max-w-[260px] flex items-center justify-center">
                <PortfolioPieChart data={portfolioData} />
              </div>
            </div>

            {/* 현재 편입 자산 요약 (0% 제외) */}
            <div className="grid grid-cols-1 gap-2 pt-3 border-t border-black/10">
              {activePortfolio.map((row) => (
                <div
                  key={row.type}
                  className="flex items-center justify-between gap-2 text-xs sm:text-sm"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: row.color }}
                    />
                    <span className="font-bold text-gray-900 shrink-0">{row.type}</span>
                    {row.ticker && (
                      <Link
                        href={`/etf/${row.ticker}`}
                        className="px-1.5 py-0.5 bg-brand-surface border border-brand/30 text-brand-dark text-xs font-mono font-bold hover:bg-brand/15 transition-colors shrink-0"
                      >
                        {row.ticker}
                      </Link>
                    )}
                  </div>
                  <span className="font-extrabold font-mono tabular-nums text-gray-900 shrink-0">
                    {row.pct}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 1. 3단계 탑다운 퀵 스타트 가이드 (기본 접힘 나침반) */}
      <HomeQuickGuide />

      {/* 2. 당신의 피비 월간 자산배분 전략 섹션 */}
      <section className="space-y-5">
        <div className="space-y-2 border-b border-black/10 pb-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="min-w-0">
            <h2 className="ui-section-heading text-xl font-extrabold tracking-tight sm:text-2xl select-none break-keep">
              이달의 시장 테마 및 핵심 처방
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5 break-keep">
              거시 경제 국면과 HRP 분산 모델에 기반한 단일 기준(SSoT) 투자 가이드
            </p>
          </div>
          <Link
            href="/monthly"
            className="group inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-gray-700 hover:text-brand-dark transition-colors whitespace-nowrap shrink-0"
          >
            <span>월간 리포트 전문 보기</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* 한줄 시장 테마 헤드라인 */}
        <div className="p-4 sm:p-5 bg-linear-to-r from-brand-surface/80 via-white to-white border border-black/15 shadow-xs">
          <p className="text-sm sm:text-base font-bold leading-relaxed tracking-tight text-brand-dark break-keep">
            &ldquo;{brief.headline}&rdquo;
          </p>
        </div>

        {/* 자산배분 핵심 처방 아코디언 */}
        <details className="group ui-card transition-all">
          <summary className="p-4 sm:p-5 flex items-center justify-between cursor-pointer select-none list-none hover:bg-black/5 transition-colors">
            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3">
              <h3 className="text-base sm:text-lg font-bold tracking-tight break-keep">
                자산배분 핵심 처방
              </h3>
              <span className="text-xs font-bold text-brand-dark bg-brand/10 px-2 py-0.5 border border-brand/30 w-fit whitespace-nowrap">
                Top-Down 포트폴리오
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-gray-600 shrink-0 ml-3">
              <span className="group-open:hidden">펼쳐보기 ▼</span>
              <span className="group-not-open:hidden">접기 ▲</span>
            </div>
          </summary>

          <div className="p-5 sm:p-6 border-t border-black/10 bg-[#FAF9F5] space-y-4">
            <p className="text-sm sm:text-base text-gray-800 leading-relaxed font-normal whitespace-pre-line text-pretty break-keep">
              {brief.sections.strategy}
            </p>
            <div className="pt-3 border-t border-black/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-gray-500">
              <span className="break-keep">* 거시 사이클 및 금리/유동성 세부 지표는 매크로 메뉴에서 심층 분석하실 수 있습니다.</span>
              <Link
                href="/macro"
                className="font-bold text-gray-900 hover:text-brand-dark transition-colors inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
              >
                <span>매크로 4대 팩트 진단하러 가기</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </details>
      </section>

      {/* 3. 전 자산군 모델 비중 상세 & 리밸런싱 히스토리 */}
      <section className="space-y-5">
        <h2 className="ui-section-heading w-full text-xl font-extrabold tracking-tight sm:text-2xl select-none break-keep">
          전 자산군 모델 비중 및 매매 이력
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {portfolioData.map((row) => {
            const isZero = row.pct === 0;
            return (
              <div
                key={row.type}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 p-4 bg-white border border-black/15 shadow-xs rounded-none ${isZero ? 'opacity-40' : ''}`}
              >
                <div className="flex items-center gap-3 text-sm sm:text-base font-bold text-gray-900 min-w-0 flex-1">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: row.color }} />
                  <span className="min-w-10 shrink-0">{row.type}</span>
                  <span className="text-gray-300 font-normal hidden sm:inline shrink-0">|</span>
                  <span className="text-xs sm:text-sm font-medium text-gray-700 truncate min-w-0">
                    {row.name}
                  </span>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 mt-1 sm:mt-0 border-t border-black/10 pt-2 sm:pt-0 sm:border-0 shrink-0 whitespace-nowrap">
                  {row.ticker ? (
                    <Link
                      href={`/etf/${row.ticker}`}
                      className="px-2 py-0.5 border border-black/15 text-gray-900 text-xs font-bold font-mono rounded-none hover:bg-brand-surface hover:text-brand-dark hover:border-brand/50 transition-colors"
                    >
                      {row.ticker}
                    </Link>
                  ) : (
                    <span className="text-xs text-gray-400 select-none">현금성</span>
                  )}
                  <span className="text-base sm:text-lg font-extrabold font-mono tabular-nums text-gray-900 min-w-10 text-right">
                    {row.pct}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-2">
          <PortfolioHistoryTimeline />
        </div>
      </section>

      {/* 4. 다음 단계 안내: 글로벌 ETF 탐색 및 대표 ETF 엑스레이 */}
      <section className="ui-card-accent p-6 sm:p-8 text-gray-900 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold tracking-tight break-keep">
              포트폴리오 비중을 정하셨나요?
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 break-keep">
              미국 및 국내 상장 글로벌 대표 ETF를 둘러보고, 상위 10대 편입 종목을 1초 만에 엑스레이 해보세요.
            </p>
          </div>
          <Link
            href="/etf"
            className="ui-btn-primary w-full sm:w-auto min-h-[44px] px-5 py-3 text-sm shrink-0"
          >
            <span>글로벌 ETF 목록 전체보기</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="pt-4 border-t border-black/10 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-gray-500 font-bold shrink-0">대표 ETF 엑스레이:</span>
          {[
            { ticker: 'SPY', name: 'S&P 500 대표지수' },
            { ticker: 'QQQ', name: '나스닥 100 성장' },
            { ticker: 'SOXX', name: '필라델피아 반도체' },
            { ticker: 'TLT', name: '미국 20년 장기국채' },
            { ticker: 'GLD', name: '글로벌 금(Gold) 대체자산' },
          ].map((item) => (
            <Link
              key={item.ticker}
              href={`/etf/${item.ticker}`}
              className="px-2.5 py-1 bg-canvas hover:bg-brand-surface border border-black/10 hover:border-brand/50 text-gray-800 hover:text-brand-dark transition-colors font-mono whitespace-nowrap"
            >
              <strong>{item.ticker}</strong> <span className="text-xs text-gray-500 font-sans">({item.name})</span>
            </Link>
          ))}
        </div>
      </section>

    </div>
  );
}

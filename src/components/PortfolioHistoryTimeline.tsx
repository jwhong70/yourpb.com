'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronUp, History, TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';
import { PB_PORTFOLIO_HISTORY, RebalancingHistoryItem } from '@/config/portfolio-history';

const formatPortfolioSummary = (raw: string) =>
  raw
    .replace(/^\[|\]$/g, '')
    .trim()
    .split(',')
    .map((part) => part.trim().replace(/:(\d+(?:\.\d+)?)$/, ':$1%'))
    .join(', ');

export default function PortfolioHistoryTimeline() {
  const [expandedId, setExpandedId] = useState<string | null>(
    PB_PORTFOLIO_HISTORY.length > 0 ? PB_PORTFOLIO_HISTORY[0].id : null
  );

  const toggleExpand = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  if (!PB_PORTFOLIO_HISTORY || PB_PORTFOLIO_HISTORY.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4 font-sans">
      <div className="border-b border-black/10 pb-3 space-y-1">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-brand" />
          <h3 className="text-lg sm:text-xl font-extrabold tracking-tight select-none">
            포트폴리오 리밸런싱 히스토리
          </h3>
        </div>
        <div className="text-xs sm:text-sm font-semibold text-gray-500 font-mono pl-7">
          총 {PB_PORTFOLIO_HISTORY.length}회 매매 집행
        </div>
      </div>

      <div className="space-y-4">
        {PB_PORTFOLIO_HISTORY.map((item: RebalancingHistoryItem) => {
          const isExpanded = expandedId === item.id;
          const sellCount = item.trades.filter(t => t.action.includes('매도') || t.action.includes('축소')).length;
          const buyCount = item.trades.filter(t => t.action.includes('매수') || t.action.includes('편입') || t.action.includes('확대')).length;

          return (
            <div
              key={item.id}
              className="border border-black/10 bg-white shadow-xs transition-all duration-200"
            >
              {/* 타임라인 헤더 (클릭 시 아코디언 토글) */}
              <button
                type="button"
                onClick={() => toggleExpand(item.id)}
                className="w-full text-left p-4 sm:p-5 flex items-start sm:items-center justify-between gap-3 hover:bg-gray-50 transition-colors select-none cursor-pointer"
              >
                <div className="flex flex-col items-start gap-2">
                  <span className="px-2.5 py-1 bg-dark-surface text-white text-xs font-mono tabular-nums font-bold shrink-0">
                    {item.date}
                  </span>
                  <div>
                    <h4 className="text-base font-extrabold leading-snug">
                      {item.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-1 text-xs text-gray-600 font-medium">
                      {sellCount > 0 && (
                        <span className="text-[#D60016] font-bold flex items-center gap-0.5">
                          <TrendingDown className="w-3.5 h-3.5" /> 매도 {sellCount}건
                        </span>
                      )}
                      {sellCount > 0 && buyCount > 0 && <span className="text-gray-300">|</span>}
                      {buyCount > 0 && (
                        <span className="text-[#007C1F] font-bold flex items-center gap-0.5">
                          <TrendingUp className="w-3.5 h-3.5" /> 매수 {buyCount}건
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <span className="text-xs font-bold text-gray-500">
                    {isExpanded ? '상세 접기' : '매매 내역 보기'}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-gray-700" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-700" />
                  )}
                </div>
              </button>

              {/* 타임라인 상세 내용 */}
              {isExpanded && (
                <div className="p-4 sm:p-6 border-t border-black/10 bg-[#FAF9F5] space-y-5 animate-accordion-in">
                  {/* 리밸런싱 요약 설명 */}
                  <div className="p-3.5 sm:p-4 bg-white border border-black/15 shadow-2xs">
                    <p className="text-xs sm:text-sm font-semibold text-gray-800 leading-relaxed text-pretty break-keep">
                      💡 {item.summary}
                    </p>
                  </div>

                  {/* 매매 실행 주문 목록 표 */}
                  <div className="space-y-2">
                    <div className="text-xs font-extrabold text-gray-700 uppercase tracking-wider">
                      실행 주문 내역 (Execution Orders)
                    </div>
                    <div className="space-y-2">
                      {item.trades.map((trade, tIdx) => {
                        const isSell = trade.action.includes('매도') || trade.action.includes('축소');
                        const diffPct = trade.newPct - trade.prevPct;

                        return (
                          <div
                            key={`${trade.ticker}-${tIdx}`}
                            className={`flex flex-col md:flex-row md:items-center justify-between p-3.5 bg-white border ${
                              isSell ? 'border-[#D60016]/40 hover:border-[#D60016]' : 'border-[#007C1F]/40 hover:border-[#007C1F]'
                            } shadow-2xs transition-colors gap-2.5 md:gap-4`}
                          >
                            {/* 좌측: 액션 뱃지 + 티커 + 종목명 */}
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <span
                                className={`px-2 py-0.5 text-xs font-black shrink-0 ${
                                  isSell
                                    ? 'bg-[#D60016] text-white'
                                    : 'bg-[#007C1F] text-white'
                                }`}
                              >
                                {trade.action}
                              </span>
                              
                              {trade.ticker ? (
                                <Link
                                  href={`/etf/${trade.ticker}`}
                                  className="px-2 py-0.5 border border-black/15 text-xs font-mono font-extrabold text-gray-900 hover:bg-dark-surface hover:text-white transition-colors shrink-0"
                                >
                                  {trade.ticker}
                                </Link>
                              ) : (
                                <span className="text-xs text-gray-400 font-mono font-bold shrink-0">CASH</span>
                              )}

                              <span className="text-xs sm:text-sm font-bold text-gray-900 truncate min-w-0">
                                {trade.name}
                              </span>
                            </div>

                            {/* 우측: 국가 구분 + 변경 전후 편입비 */}
                            <div className="flex items-center justify-between md:justify-end gap-3 border-t border-gray-100 md:border-0 pt-2 md:pt-0 shrink-0">
                              <span className="text-[11px] font-bold text-gray-500 bg-gray-100 px-1.5 py-0.5 whitespace-nowrap shrink-0">
                                {trade.country}
                              </span>
                              <div className="flex items-center gap-2 font-mono tabular-nums shrink-0 whitespace-nowrap">
                                <span className="text-xs text-gray-500 font-bold">{trade.prevPct}%</span>
                                <ArrowRight className="w-3 h-3 text-gray-400" />
                                <span className="text-sm font-black text-gray-900">{trade.newPct}%</span>
                                <span
                                  className={`text-xs font-bold ${
                                    isSell ? 'text-[#D60016]' : 'text-[#007C1F]'
                                  }`}
                                >
                                  ({diffPct > 0 ? `+${diffPct}%p` : `${diffPct}%p`})
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 변경 전후 포트폴리오 비교 문자열 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-xs font-mono tabular-nums">
                    <div className="p-2.5 bg-white border border-black/10">
                      <span className="font-bold text-gray-500 block mb-1">기존 비중</span>
                      <span className="text-gray-800 font-semibold break-keep">{formatPortfolioSummary(item.previousPortfolio)}</span>
                    </div>
                    <div className="p-2.5 bg-white border border-black/10">
                      <span className="font-bold text-gray-500 block mb-1">변경 후 비중</span>
                      <span className="text-gray-900 font-extrabold break-keep">{formatPortfolioSummary(item.newPortfolio)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

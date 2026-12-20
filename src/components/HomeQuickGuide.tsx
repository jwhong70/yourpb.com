'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ExternalLink } from 'lucide-react';

export default function HomeQuickGuide() {
  const [isOpen, setIsOpen] = useState(false);

  const coreSteps = [
    {
      step: 'STEP 1',
      badge: '매크로 · 큰 숲',
      title: '시장의 큰 흐름과 모델 비중을 확인하세요',
      desc: '금리·유동성·리스크 지표와 이달의 피비 모델 포트폴리오를 확인해 자산배분의 큰 틀을 잡습니다.',
      linkText: '이달의 거시 국면 보기',
      href: '/macro',
      accent: 'brand' as const,
    },
    {
      step: 'STEP 2',
      badge: 'ETF 탐색',
      title: '내 자산의 기둥이 될 ETF를 선택하세요',
      desc: '비중에 맞춰 미국·국내 상장 글로벌 대표 ETF 308종(시장·섹터·테마·채권·대체)을 탐색합니다.',
      linkText: '글로벌 ETF 목록 보기',
      href: '/etf',
      accent: 'dark' as const,
    },
    {
      step: 'STEP 3',
      badge: 'ETF 엑스레이',
      title: 'ETF 속 구성종목과 비중을 투시하세요',
      desc: '선택한 ETF 안에 어떤 종목과 국가·섹터가 담겼는지, 120주 주봉 흐름과 함께 정밀 분석합니다.',
      linkText: '대표 ETF(SPY) 투시하기',
      href: '/etf/SPY',
      accent: 'dark' as const,
    },
    {
      step: 'STEP 4',
      badge: '개별종목 리서치',
      title: '핵심 우량주와 보유 대형주를 진단하세요',
      desc: 'ETF 속 핵심 편입종목 및 이미 보유 중인 1,000여 개 국내외 우량주의 재무와 주봉을 확인합니다.',
      linkText: '대표 우량주(NVDA) 진단',
      href: '/stock/NVDA',
      accent: 'brand' as const,
    },
  ];

  const plusTools = [
    {
      label: 'PLUS 1',
      badge: '이론 학습',
      title: '선행학습실 (50강)',
      desc: '자산관리 기초부터 절세·리밸런싱까지 50일 코스로 차근차근 익히세요.',
      linkText: '선행학습 시작하기',
      href: '/learning',
    },
    {
      label: 'PLUS 2',
      badge: '심리 점검',
      title: '행동 편향 진단 (19대)',
      desc: '매수 전 내 투자 심리와 무의식 편향을 1분 진단으로 미리 점검하세요.',
      linkText: '1분 편향 진단하기',
      href: '/diagnosis',
    },
    {
      label: 'PLUS 3',
      badge: '실전 연습',
      title: 'ETF 투자 시뮬레이터',
      desc: '36종 ETF·실제 매크로·월별 핵심 뉴스·5/20주 시그널로 매매 타이밍을 훈련하세요.',
      linkText: '시뮬레이터 실행하기',
      href: '/simulator',
    },
  ];

  return (
    <section className="bg-white border border-black/10 rounded-none shadow-xs overflow-hidden transition-all duration-200">
      {/* 1줄 상단 헤더: 기본 접힘 */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-black/5 transition-colors cursor-pointer select-none"
        aria-expanded={isOpen}
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm sm:text-base font-extrabold tracking-tight text-gray-900 break-keep">
              이 사이트 대체 어떻게 쓰는 건가요?
            </h2>
            <span className="text-[11px] font-bold text-brand-dark bg-brand/15 px-2 py-0.5 border border-brand/30 whitespace-nowrap">
              핵심 4단계 + PLUS 3
            </span>
          </div>
          <p className="text-xs text-gray-500 hidden sm:block truncate">
            매크로 → ETF → 엑스레이 → 개별종목 4단계와 학습·심리·시뮬레이터 3종
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 ml-3">
          <span className="text-xs font-bold text-gray-500 whitespace-nowrap">
            {isOpen ? '접기 ▲' : '펼쳐보기 ▼'}
          </span>
        </div>
      </button>

      {isOpen && (
        <div className="p-4 sm:p-6 border-t border-black/10 bg-[#FAF9F5] space-y-6">
          {/* 핵심 4단계 (모바일 1열 / 태블릿 2×2 / 데스크톱 4열) */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-brand-dark bg-brand-surface border border-brand/30 px-2 py-0.5 whitespace-nowrap">
                핵심 4단계
              </span>
              <span className="text-xs sm:text-sm font-bold text-gray-900 break-keep">
                탑다운 리서치 순서 (숲 → 기둥 → 속살 → 나무)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {coreSteps.map((item) => (
                <div
                  key={item.step}
                  className="bg-white border border-black/10 hover:border-brand hover:shadow-md transition-all duration-200 p-4 flex flex-col justify-between group shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="text-[11px] font-bold text-gray-500 font-mono whitespace-nowrap">
                        {item.step}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 whitespace-nowrap border ${
                          item.accent === 'brand'
                            ? 'bg-brand-surface text-brand-dark border-brand/30'
                            : 'bg-[#FAF9F5] text-gray-800 border-black/15'
                        }`}
                      >
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-gray-900 mb-1.5 leading-snug group-hover:text-brand transition-colors break-keep">
                      {item.title}
                    </h3>
                    <p className="text-xs text-gray-600 leading-relaxed mb-4 break-keep">
                      {item.desc}
                    </p>
                  </div>
                  <Link
                    href={item.href}
                    className="inline-flex items-center justify-between w-full pt-2.5 border-t border-black/10 text-xs font-bold text-gray-800 group-hover:text-brand transition-colors min-h-[36px]"
                  >
                    <span>{item.linkText}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1 shrink-0" />
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* PLUS 3종 성장 도구 (모바일 1열 / 데스크톱 3열 대칭) */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-white bg-dark-surface px-2 py-0.5 whitespace-nowrap">
                PLUS 3
              </span>
              <span className="text-xs sm:text-sm font-bold text-gray-900 break-keep">
                자기주도 투자 역량 강화 도구 (이론 → 심리 → 연습)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
              {plusTools.map((tool) => (
                <div
                  key={tool.label}
                  className="bg-white border border-black/10 border-l-4 border-l-brand hover:border-brand hover:shadow-md transition-all duration-200 p-4 flex flex-col justify-between group shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-black text-brand font-mono whitespace-nowrap">
                        {tool.label}
                      </span>
                      <span className="text-[11px] font-bold text-brand-dark bg-brand-surface border border-brand/30 px-2 py-0.5 whitespace-nowrap">
                        {tool.badge}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-gray-900 mb-1.5 group-hover:text-brand transition-colors break-keep">
                      {tool.title}
                    </h3>
                    <p className="text-xs text-gray-600 leading-relaxed mb-4 break-keep">
                      {tool.desc}
                    </p>
                  </div>
                  <Link
                    href={tool.href}
                    className="inline-flex items-center justify-between w-full pt-2.5 border-t border-black/10 text-xs font-bold text-gray-800 group-hover:text-brand transition-colors min-h-[36px]"
                  >
                    <span>{tool.linkText}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1 shrink-0" />
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* 하단 인스타그램 옴니채널 연계 배너 */}
          <div className="flex flex-col gap-3 bg-white p-4 sm:p-5 border border-black/10 border-l-4 border-l-[#833AB4] shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold text-[#833AB4] bg-purple-50 px-2.5 py-0.5 border border-purple-200 whitespace-nowrap">
                인스타그램 월~금·일 저녁 7시 연재
              </span>
              <strong className="text-sm sm:text-base font-bold text-gray-900 break-keep">
                글과 데이터 표가 다소 낯설거나 어려우신가요?
              </strong>
            </div>
            <p className="text-xs sm:text-sm text-gray-700 leading-relaxed break-keep">
              웹 리포트와 함께 인스타그램 <span className="text-gray-950 font-bold">퇴근길 60초 릴스 처방전</span>(토요일 휴식)을 함께 보시면 투자 흐름을 훨씬 쉽고 깊이 있게 파악하실 수 있습니다.
            </p>
            <div className="pt-1">
              <a
                href="https://www.instagram.com/yourpb_hong/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-dark-surface hover:bg-dark-surface-hover text-white border border-black/20 font-bold text-xs sm:text-sm transition-all shadow-xs whitespace-nowrap cursor-pointer"
              >
                <span>인스타그램 60초 릴스 보러가기</span>
                <ExternalLink className="w-3.5 h-3.5 text-brand" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

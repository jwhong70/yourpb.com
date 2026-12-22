'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { HeartOff, LogIn } from 'lucide-react';
import WishlistButton from '@/components/WishlistButton';

interface ETF {
  ticker: string;
  name: string;
  category: string;
  report: string;
  leverage: string | null;
}

interface WishlistGridProps {
  wishlist: ETF[];
  isLoggedIn: boolean;
}

export default function WishlistGrid({ wishlist, isLoggedIn }: WishlistGridProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // 모바일 가로 스크롤 시 활성 인덱스 계산
  const handleScroll = () => {
    if (!scrollRef.current) return;
    const container = scrollRef.current;
    const scrollLeft = container.scrollLeft;
    const itemWidth = container.clientWidth / 2; // 카드 2장이 100%이므로 카드 1개는 너비의 절반
    if (itemWidth > 0) {
      const index = Math.round(scrollLeft / itemWidth);
      setActiveIndex(index);
    }
  };

  const getCategoryAccentClass = (category: string) => {
    switch (category) {
      case '시장':
        return 'bg-blue-primary';
      case '섹터':
        return 'bg-red-accent';
      case '테마':
        return 'bg-brand';
      case '채권':
        return 'bg-green-accent';
      case '대체':
        return 'bg-navy';
      default:
        return 'bg-brand';
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white border border-black/10 rounded-none text-center space-y-6 max-w-2xl mx-auto shadow-xs">
        <div className="w-16 h-16 bg-brand/10 rounded-full flex items-center justify-center text-brand-dark">
          <LogIn className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-extrabold select-none">로그인이 필요한 서비스입니다</h3>
          <p className="text-base text-gray-500">찜 목록을 확인하고 관리하려면 로그인해 주세요.</p>
        </div>
        <Link
          href="/login"
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-dark-surface hover:bg-dark-surface-hover active:scale-95 text-white text-base font-black rounded-none shadow-md transition-all"
        >
          <span>로그인하러 가기</span>
        </Link>
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 bg-white border border-black/10 rounded-none text-center space-y-4 max-w-2xl mx-auto shadow-xs">
        <div className="w-16 h-16 bg-black/5 rounded-full flex items-center justify-center text-gray-400">
          <HeartOff className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <h3 className="text-2xl font-extrabold select-none">찜한 ETF가 없습니다</h3>
          <p className="text-base text-gray-500">관심 있는 ETF를 찾아 하트를 눌러보세요!</p>
        </div>
        <Link
          href="/etf"
          className="text-base font-bold text-brand-dark hover:underline"
        >
          ETF 목록 둘러보기 &rarr;
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-2">
        <span className="text-sm text-gray-500 font-semibold tabular-nums">
          내가 찜한 ETF: <strong className="text-gray-900 text-base">{wishlist.length}</strong>개 항목
        </span>
      </div>

      {/* 모바일 560px 이하 flex-nowrap 스냅 레이아웃, 초과 시 grid 레이아웃 분기 */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex flex-nowrap overflow-x-auto min-[561px]:grid min-[561px]:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 max-[560px]:gap-3 snap-x snap-mandatory scroll-smooth pb-4 scrollbar-none"
      >
        {wishlist.map((etf) => {
          return (
            <div
              key={etf.ticker}
              className="cv-card w-[calc(50%-6px)] shrink-0 min-[561px]:w-auto snap-start group flex flex-col justify-between bg-white border border-black/10 rounded-none shadow-xs hover:-translate-y-0.5 hover:border-brand/60 hover:shadow-md transition-all duration-200"
            >
              {/* 상단 카테고리 포인트 라인 */}
              <div className={`h-1 w-full ${getCategoryAccentClass(etf.category)}`} />

              <Link
                href={`/etf/${etf.ticker}`}
                className="p-3.5 flex flex-col gap-2 grow group-hover:text-brand-dark transition-colors"
              >
                <div className="flex items-center justify-between gap-1.5 min-h-[20px]">
                  <span className="text-[11px] font-bold text-gray-600 bg-canvas border border-black/10 px-1.5 py-0.5 whitespace-nowrap">
                    {etf.category}
                  </span>
                  {etf.leverage && (
                    <span className="text-[10px] font-bold text-white bg-red-accent px-1.5 py-0.5 whitespace-nowrap">
                      {etf.leverage}
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <span className="text-base font-extrabold text-body-dark tracking-tight block font-mono leading-none">
                    {etf.ticker}
                  </span>
                  <h3 className="text-sm font-semibold text-gray-800 line-clamp-2 leading-snug break-keep min-h-[2.6em]">
                    {etf.name}
                  </h3>
                </div>
              </Link>

              {/* 하단 정보 영역 */}
              <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 border-t border-black/10 bg-canvas/50">
                <span className="text-xs text-gray-500 font-medium truncate">
                  {etf.report || etf.category}
                </span>
                <WishlistButton
                  ticker={etf.ticker}
                  initialIsWished={true} // 이 그리드는 모두 찜한 ETF들만 보여줌
                  isLoggedIn={isLoggedIn}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* 모바일 전용 닷 인디케이터 (560px 이하에서만 노출) */}
      <div className="flex min-[561px]:hidden justify-center gap-1.5 pt-4">
        {wishlist.map((_, idx) => (
          <span
            key={idx}
            className={`w-1.5 h-1.5 rounded-full transition-all duration-200 ${
              activeIndex === idx ? 'bg-dark-surface w-3' : 'bg-dark-surface/20'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

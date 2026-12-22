'use client';

import React, { useState, useRef, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useQueryState, parseAsString, parseAsStringLiteral } from 'nuqs';
import WishlistButton from '@/components/WishlistButton';
import Fuse from 'fuse.js';

interface ETF {
  ticker: string;
  name: string;
  category: string;
  report: string;
  leverage: string | null;
  interest?: string;
}

interface FilterProps {
  initialEtfs: ETF[];
  initialWishlistTickers?: string[];
  isLoggedIn?: boolean;
  children?: (filteredEtfs: ETF[]) => React.ReactNode;
}

export default function Filter({ 
  initialEtfs, 
  initialWishlistTickers = [], 
  isLoggedIn = false, 
  children 
}: FilterProps) {
  // 필터 상태 변수 (nuqs URL 쿼리 연동 - 뒤로가기 및 새로고침 시에도 상태 유지)
  const [interestFilter, setInterestFilter] = useQueryState(
    'interest',
    parseAsStringLiteral(['y', 'all'] as const).withDefault('all')
  );
  const [leverageFilter, setLeverageFilter] = useQueryState(
    'leverage',
    parseAsStringLiteral(['exclude', 'include'] as const).withDefault('exclude')
  );
  
  // 가로 스크롤 상태 트래킹을 위한 state와 ref
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // 인피니트 스크롤: 초기 24개 노출 후 스크롤에 따라 24개씩 점진적 확장
  const [visibleCount, setVisibleCount] = useState(24);
  const cardLoaderRef = useRef<HTMLDivElement>(null);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const container = e.currentTarget;
    const cardWidth = container.firstElementChild?.getBoundingClientRect().width || 0;
    const gap = 16; // max-[560px]:gap-4 = 16px
    const itemWidth = cardWidth + gap;
    if (itemWidth > 0) {
      const index = Math.round(container.scrollLeft / itemWidth);
      setActiveIndex(index);

      // 모바일 가로 스크롤: 끝에서 4개 카드 전에 도달하면 다음 12개 카드 추가 로드
      if (index >= visibleCount - 4) {
        setVisibleCount((prev) => prev + 12);
      }
    }
  };
  const [selectedCategory, setSelectedCategory] = useQueryState(
    'category',
    parseAsString.withDefault('all')
  );
  const [selectedReport, setSelectedReport] = useQueryState(
    'report',
    parseAsString.withDefault('all')
  );
  const [searchTerm, setSearchTerm] = useQueryState(
    'q',
    parseAsString.withDefault('')
  );
  
  // 사용자가 설정한 현재 ETF 필터 URL을 파라미터 상태로부터 정밀 조합
  const getFilterUrl = () => {
    const params = new URLSearchParams();
    if (interestFilter && interestFilter !== 'all') params.set('interest', interestFilter);
    if (leverageFilter && leverageFilter !== 'exclude') params.set('leverage', leverageFilter);
    if (selectedCategory && selectedCategory !== 'all') params.set('category', selectedCategory);
    if (selectedReport && selectedReport !== 'all') params.set('report', selectedReport);
    if (searchTerm && searchTerm.trim()) params.set('q', searchTerm.trim());
    const qs = params.toString();
    return qs ? `/etf?${qs}` : '/etf';
  };

  // 필터 및 검색어 변경 시 세션 스토리지에 복귀 URL 실시간 보존
  useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('yourpb_last_list_url_/etf', getFilterUrl());
    }
  }, [interestFilter, leverageFilter, selectedCategory, selectedReport, searchTerm]);

  // 상세 페이지 진입 시 세션 스토리지에 네비게이션 출처 기록
  const recordListNav = () => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('yourpb_last_list_path', '/etf');
      sessionStorage.setItem('yourpb_last_list_url_/etf', getFilterUrl());
    }
  };

  // 0차 필터링: 관심/찜 필터 적용
  const etfsFilteredByInterest = useMemo(() => {
    return initialEtfs.filter((e: ETF) => {
      if (interestFilter === 'all') return true;
      return e.interest === 'y' || initialWishlistTickers.includes(e.ticker);
    });
  }, [initialEtfs, interestFilter, initialWishlistTickers]);

  // 1차 필터링: 레버리지 필터 적용
  const etfsAfterLeverage = useMemo(() => {
    return etfsFilteredByInterest.filter((etf: ETF) => {
      if (leverageFilter === 'exclude') {
        return etf.leverage === null;
      }
      return true; // 'include' 선택 시 레버리지 및 비레버리지 종목 전체 조회
    });
  }, [etfsFilteredByInterest, leverageFilter]);

  // 대분류 고유 목록 자동 추출 (관심 및 레버리지 필터링 적용된 후의 데이터 기준)
  const categories = useMemo(() => {
    return Array.from(new Set(etfsAfterLeverage.map((e: ETF) => e.category).filter(Boolean)));
  }, [etfsAfterLeverage]);

  // 2차 필터링: 대분류 필터 적용
  const etfsAfterCategory = useMemo(() => {
    return etfsAfterLeverage.filter((etf: ETF) => {
      if (selectedCategory === 'all') return true;
      return etf.category === selectedCategory;
    });
  }, [etfsAfterLeverage, selectedCategory]);

  // 중분류 고유 목록 자동 추출 (현재 선택된 대분류 및 레버리지 상태에서만 나오는 중분류를 보여줌으로써 다이나믹 연동)
  const reports = useMemo(() => {
    return Array.from(new Set(etfsAfterCategory.map((e: ETF) => e.report).filter(Boolean))).sort();
  }, [etfsAfterCategory]);

  // 대분류 클릭 시 중분류 및 검색어 초기화
  const handleCategoryClick = (category: string) => {
    setSelectedCategory(category);
    setSelectedReport('all');
    setSearchTerm('');
  };

  // Fuse.js 인스턴스 생성 (티커 가중치 0.6, 종목명 가중치 0.4, 퍼지 threshold 0.35)
  const fuse = useMemo(() => {
    return new Fuse(initialEtfs, {
      keys: [
        { name: 'ticker', weight: 0.6 },
        { name: 'name', weight: 0.4 },
      ],
      threshold: 0.35,
      ignoreLocation: true,
      minMatchCharLength: 1,
    });
  }, [initialEtfs]);

  // 최종 필터링: 중분류 및 Fuse.js 지능형 퍼지 검색 적용
  const filteredEtfs = useMemo(() => {
    const term = searchTerm.trim();

    // 검색어가 있을 경우: Fuse.js 퍼지 검색 우선 실행
    let candidateEtfs: ETF[];
    if (term) {
      const fuseResults = fuse.search(term);
      candidateEtfs = fuseResults.map((r) => r.item);
    } else {
      candidateEtfs = etfsAfterCategory;
    }

    // 중분류 및 카테고리/관심/레버리지 필터 조건과 교집합 필터링
    return candidateEtfs.filter((etf: ETF) => {
      // 카테고리/레버리지/관심 필터 조건 만족 여부 검사
      const matchesBase = etfsAfterCategory.some((c) => c.ticker === etf.ticker);
      const matchesReport = selectedReport === 'all' || etf.report === selectedReport;
      return matchesBase && matchesReport;
    });
  }, [etfsAfterCategory, fuse, selectedReport, searchTerm]);

  // 필터 조건 변경 시 노출 개수를 24개로 리셋
  useEffect(() => {
    setVisibleCount(24);
  }, [interestFilter, leverageFilter, selectedCategory, selectedReport, searchTerm]);

  // 데스크톱 세로 스크롤 IntersectionObserver (400px 전에 미리 다음 24개 로드)
  useEffect(() => {
    const target = cardLoaderRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + 24, filteredEtfs.length));
        }
      },
      { rootMargin: '400px' }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [filteredEtfs.length]);

  const visibleEtfs = useMemo(() => {
    return filteredEtfs.slice(0, visibleCount);
  }, [filteredEtfs, visibleCount]);

  // 카테고리별 상단 포인트 라인 매핑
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

  return (
    <div className="space-y-8">
      {/* 필터 컨트롤 영역 */}
      <div className="bg-box-bg p-6 rounded-none border border-t-[#000000] border-b-[#000000] border-l-white border-r-white space-y-6">
        
        {/* 0단계: 유니버스 전체 vs 관심만 토글 (최상단 배치) */}
        <div className="flex justify-start">
          <div className="inline-flex rounded-none bg-box-bg border border-t-[#000000] border-b-[#000000] border-l-white border-r-white p-1 shadow-xs select-none">
            <button
              type="button"
              onClick={() => {
                setInterestFilter('all');
                setSelectedCategory('all');
                setSelectedReport('all');
                setSearchTerm('');
              }}
              className={`w-28 py-1.5 text-xs font-bold rounded-none transition-all cursor-pointer ${
                interestFilter === 'all'
                  ? 'bg-dark-surface text-white shadow-xs'
                  : 'text-gray-500 hover:text-gray-950'
              }`}
            >
              유니버스 전체
            </button>
            <button
              type="button"
              onClick={() => {
                setInterestFilter('y');
                setSelectedCategory('all');
                setSelectedReport('all');
                setSearchTerm('');
              }}
              className={`w-28 py-1.5 text-xs font-bold rounded-none transition-all cursor-pointer ${
                interestFilter === 'y'
                  ? 'bg-dark-surface text-white shadow-xs'
                  : 'text-gray-500 hover:text-gray-950'
              }`}
            >
              관심만
            </button>
          </div>
        </div>

        {/* 1단계: 레버리지 토글 */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 border-t border-dark-surface pt-4">
          <span className="text-xs text-[#000000] font-bold uppercase tracking-wider w-20">레버리지</span>
          <div className="flex gap-2 w-full sm:w-auto">
            <button
              onClick={() => { setLeverageFilter('exclude'); setSelectedCategory('all'); setSelectedReport('all'); setSearchTerm(''); }}
              className={`flex-1 sm:flex-initial sm:w-36 py-1.5 rounded-none text-xs font-bold transition-all cursor-pointer border text-center ${
                leverageFilter === 'exclude'
                  ? 'bg-dark-surface text-white border-dark-surface shadow-md'
                  : 'bg-white text-gray-800 border-black/20 hover:bg-black/5 shadow-sm'
              }`}
            >
              레버리지 제외
            </button>
            <button
              onClick={() => { setLeverageFilter('include'); setSelectedCategory('all'); setSelectedReport('all'); setSearchTerm(''); }}
              className={`flex-1 sm:flex-initial sm:w-36 py-1.5 rounded-none text-xs font-bold transition-all cursor-pointer border text-center ${
                leverageFilter === 'include'
                  ? 'bg-dark-surface text-white border-dark-surface shadow-md'
                  : 'bg-white text-gray-800 border-black/20 hover:bg-black/5 shadow-sm'
              }`}
            >
              레버리지 포함
            </button>
          </div>
        </div>

        {/* 2단계: 대분류 */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 border-t border-dark-surface pt-4">
          <span className="text-xs text-[#000000] font-bold uppercase tracking-wider w-20">대분류</span>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleCategoryClick('all')}
              className={`px-4 py-1.5 rounded-none text-xs font-bold transition-all cursor-pointer border ${
                selectedCategory === 'all'
                  ? 'bg-dark-surface text-white border-dark-surface shadow-md'
                  : 'bg-white text-gray-800 border-black/20 hover:bg-black/5 shadow-sm'
              }`}
            >
              전체
            </button>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => handleCategoryClick(category)}
                className={`px-4 py-1.5 rounded-none text-xs font-bold transition-all cursor-pointer border ${
                  selectedCategory === category
                    ? 'bg-dark-surface text-white border-dark-surface shadow-md'
                    : 'bg-white text-gray-800 border-black/20 hover:bg-black/5 shadow-sm'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* 3단계: 중분류 */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 border-t border-dark-surface pt-4">
          <span className="text-xs text-[#000000] font-bold uppercase tracking-wider w-20">중분류</span>
          <div className="relative w-full sm:max-w-xs">
            <select
              value={selectedReport}
              onChange={(e) => setSelectedReport(e.target.value)}
              className="w-full px-4 py-2 text-xs font-bold bg-white text-gray-800 border border-black/20 rounded-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-black appearance-none"
            >
              <option value="all">전체</option>
              {reports.map((report) => (
                <option key={report} value={report}>
                  {report}
                </option>
              ))}
            </select>
            {/* 드롭다운 커스텀 화살표 */}
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
              </svg>
            </div>
          </div>
        </div>

        {/* 4단계: 종목명 또는 티커 검색 */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 border-t border-dark-surface pt-4">
          <span className="text-xs text-[#000000] font-bold uppercase tracking-wider shrink-0">종목명 또는 티커 검색</span>
          <div className="relative w-full sm:max-w-md">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="종목명 또는 티커(SPY, QQQ 등)를 입력하세요..."
              className="w-full px-4 py-2 text-xs bg-white border border-black/20 rounded-none focus:outline-none focus:ring-1 focus:ring-black placeholder:text-gray-400 font-bold"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-gray-600 text-xs font-bold cursor-pointer"
              >
                비우기
              </button>
            )}
          </div>
        </div>

      </div>

      {children ? (
        children(filteredEtfs)
      ) : (
        /* 필터링 결과 그리드 */
        <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <span className="text-xs text-gray-500 font-semibold tabular-nums">
              조회 결과: <strong className="text-gray-900 text-sm">{filteredEtfs.length}</strong>개 항목
            </span>
          </div>

          {filteredEtfs.length > 0 ? (
            <div className="relative">
              <div
                ref={scrollContainerRef}
                onScroll={handleScroll}
                style={{
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none'
                }}
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 max-[560px]:flex max-[560px]:flex-row max-[560px]:overflow-x-auto max-[560px]:snap-x max-[560px]:snap-mandatory max-[560px]:gap-3 max-[560px]:pb-4 scrollbar-none"
              >
                {visibleEtfs.map((etf, index) => {
                  const isWished = initialWishlistTickers.includes(etf.ticker);

                  return (
                    <div
                      key={etf.ticker}
                      className={`cv-card group flex flex-col justify-between bg-white border border-black/10 rounded-none shadow-xs hover:-translate-y-0.5 hover:border-brand/60 hover:shadow-md transition-all duration-200 max-[560px]:w-[calc(50%-6px)] max-[560px]:shrink-0 ${
                        index % 2 === 0 ? 'max-[560px]:snap-start' : ''
                      }`}
                    >
                      {/* 상단 카테고리 포인트 라인 */}
                      <div className={`h-1 w-full ${getCategoryAccentClass(etf.category)}`} />

                      {/* 상단 리서치 카드 정보 */}
                      <Link
                        href={`/etf/${etf.ticker}`}
                        onClick={recordListNav}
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

                      {/* 하단 메타 / 찜 영역 */}
                      <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 border-t border-black/10 bg-canvas/50">
                        <span className="text-xs text-gray-500 font-medium truncate">
                          {etf.report || etf.category}
                        </span>
                        <WishlistButton
                          ticker={etf.ticker}
                          initialIsWished={isWished}
                          isLoggedIn={isLoggedIn}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 모바일 위치 인디케이터 (화면 너비 560px 이하) */}
              {filteredEtfs.length > 2 && (
                <div className="flex min-[561px]:hidden justify-center items-center gap-2 pt-4">
                  <div className="px-3.5 py-1 bg-dark-surface text-[#EA580C] text-xs font-mono font-bold tabular-nums rounded-full border border-[#EA580C]/40 shadow-sm select-none">
                    {Math.min(Math.floor(activeIndex / 2) + 1, Math.ceil(filteredEtfs.length / 2))} / {Math.ceil(filteredEtfs.length / 2)}
                  </div>
                </div>
              )}

              {/* 데스크톱/추가 로드 감지 센티넬 */}
              {visibleCount < filteredEtfs.length && (
                <div ref={cardLoaderRef} className="py-6 text-center text-xs text-gray-400 font-sans font-medium select-none">
                  다음 관심 ETF 불러오는 중...
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 bg-white border border-black/10 rounded-none text-center shadow-xs">
              <span className="text-sm text-gray-400 font-semibold">
                해당하는 관심 ETF 상품이 존재하지 않습니다.
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useState, useMemo, useEffect, useTransition, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, Lock, Heart } from 'lucide-react';
import { useQueryState, parseAsString, parseAsStringLiteral } from 'nuqs';
import { toggleStockWishlist } from '@/app/actions/stock_wishlist';
import { toast } from 'sonner';
import Fuse from 'fuse.js';

export interface StockWithPrice {
  ticker: string;
  name: string;
  sector2: string;
  industry2: string;
  interest: string;
  close: number | null;
  yield_1w: number | null;
  yield_5w: number | null;
  yield_20w: number | null;
  yield_60w: number | null;
  yield_120w: number | null;
}

interface FilterProps {
  initialStocks: StockWithPrice[];
  initialWishlistTickers?: string[];
  isLoggedIn?: boolean;
  isPremium: boolean;
}

export default function Filter({
  initialStocks,
  initialWishlistTickers = [],
  isLoggedIn = false,
  isPremium,
}: FilterProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  // 주식 목록 상태 관리 (초기값: 로그인 시 DB 찜 목록 반영)
  const [stocks, setStocks] = useState<StockWithPrice[]>(() => {
    if (isLoggedIn && initialWishlistTickers.length > 0) {
      return initialStocks.map((s) => ({
        ...s,
        interest: initialWishlistTickers.includes(s.ticker) ? 'y' : 'n',
      }));
    }
    return initialStocks;
  });

  // 컴포넌트 마운트 시: 비로그인이면 localStorage에서 로드, 로그인 시 서버 찜 목록 반영
  useEffect(() => {
    queueMicrotask(() => {
      try {
        if (isLoggedIn) {
          setStocks((prev) =>
            prev.map((s) => ({
              ...s,
              interest: initialWishlistTickers.includes(s.ticker) ? 'y' : 'n',
            }))
          );
          localStorage.setItem('yourpb_interest_tickers_v2', JSON.stringify(initialWishlistTickers));
        } else {
          const stored = localStorage.getItem('yourpb_interest_tickers_v2');
          if (stored) {
            const tickers: string[] = JSON.parse(stored);
            setStocks((prev) =>
              prev.map((s) => ({
                ...s,
                interest: tickers.includes(s.ticker) ? 'y' : 'n',
              }))
            );
          } else {
            setStocks((prev) =>
              prev.map((s) => ({
                ...s,
                interest: 'n',
              }))
            );
          }
        }
      } catch (e) {
        console.error('Failed to load stock interest tickers:', e);
      }
    });
  }, [isLoggedIn, initialWishlistTickers]);

  // 필터 상태 (디폴트: 유니버스 전체, nuqs URL 연동)
  const [interestFilter, setInterestFilter] = useQueryState(
    'interest',
    parseAsStringLiteral(['y', 'all'] as const).withDefault('all')
  );
  const [selectedSector, setSelectedSector] = useQueryState(
    'sector',
    parseAsString.withDefault('all')
  );
  const [selectedIndustry, setSelectedIndustry] = useQueryState(
    'industry',
    parseAsString.withDefault('all')
  );
  const [selectedPeriod, setSelectedPeriod] = useQueryState(
    'period',
    parseAsStringLiteral(['1w', '5w', '20w', '60w', '120w'] as const).withDefault('1w')
  );
  const [searchTerm, setSearchTerm] = useQueryState(
    'q',
    parseAsString.withDefault('')
  );

  // 정렬 상태 (기본 정렬: yield_1w, 내림차순 desc)
  const [sortColumn, setSortColumn] = useQueryState(
    'sort',
    parseAsString.withDefault('yield_1w')
  );
  const [sortDirection, setSortDirection] = useQueryState(
    'dir',
    parseAsStringLiteral(['asc', 'desc'] as const).withDefault('desc')
  );

  // 사용자가 설정한 현재 주식 필터 URL을 파라미터 상태로부터 정밀 조합
  const getFilterUrl = () => {
    const params = new URLSearchParams();
    if (interestFilter && interestFilter !== 'all') params.set('interest', interestFilter);
    if (selectedSector && selectedSector !== 'all') params.set('sector', selectedSector);
    if (selectedIndustry && selectedIndustry !== 'all') params.set('industry', selectedIndustry);
    if (selectedPeriod && selectedPeriod !== '1w') params.set('period', selectedPeriod);
    if (searchTerm && searchTerm.trim()) params.set('q', searchTerm.trim());
    if (sortColumn && sortColumn !== 'yield_1w') params.set('sort', sortColumn);
    if (sortDirection && sortDirection !== 'desc') params.set('dir', sortDirection);
    const qs = params.toString();
    return qs ? `/stock?${qs}` : '/stock';
  };

  // 필터 및 검색어 변경 시 세션 스토리지에 복귀 URL 실시간 보존
  useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('yourpb_last_list_url_/stock', getFilterUrl());
    }
  }, [interestFilter, selectedSector, selectedIndustry, selectedPeriod, searchTerm, sortColumn, sortDirection]);

  // 관심 종목 등록/해제 핸들러 (하이브리드: 로그인 시 DB + localStorage, 비로그인 시 localStorage)
  const handleToggleInterest = (e: React.MouseEvent, ticker: string, currentInterest: string) => {
    e.stopPropagation(); // 행 클릭 이벤트가 상세 페이지 이동을 유도하는 것 방지

    const nextInterest = currentInterest === 'y' ? 'n' : 'y';

    // 1. UI 상태 즉시 반영 (낙관적 업데이트)
    setStocks((prev) =>
      prev.map((s) => (s.ticker === ticker ? { ...s, interest: nextInterest } : s))
    );

    // 2. 토스트 피드백 표시
    if (nextInterest === 'y') {
      toast.success(`${ticker} 관심 종목에 추가되었습니다.`, {
        description: isLoggedIn
          ? '내 계정 찜 목록에 안전하게 저장되었습니다.'
          : '임시 저장되었습니다. 로그인 시 계정에 영구 보존됩니다.',
      });
    } else {
      toast.info(`${ticker} 관심 종목에서 제외되었습니다.`);
    }

    // 3. localStorage 업데이트
    try {
      const stored = localStorage.getItem('yourpb_interest_tickers_v2');
      let tickers: string[] = stored ? JSON.parse(stored) : [];

      if (nextInterest === 'y') {
        if (!tickers.includes(ticker)) {
          tickers.push(ticker);
        }
      } else {
        tickers = tickers.filter((t) => t !== ticker);
      }

      localStorage.setItem('yourpb_interest_tickers_v2', JSON.stringify(tickers));
    } catch (err) {
      console.error('Failed to update localStorage for interest tickers:', err);
    }

    // 4. 로그인 상태일 경우 Supabase DB와 비동기 동기화
    if (isLoggedIn) {
      startTransition(async () => {
        try {
          const result = await toggleStockWishlist(ticker);
          if (result && result.error) {
            console.error('Failed to sync stock wishlist on server:', result.error);
            toast.error(result.error);
          }
        } catch (error) {
          console.error('toggleStockWishlist error:', error);
          toast.error('관심 종목 동기화 중 오류가 발생했습니다.');
        }
      });
    }
  };

  // 1. 대분류(sector2) 고유 목록 자동 추출 (필터 상태 연동)
  const sectors = useMemo(() => {
    const stocksFilteredByInterest = interestFilter === 'y'
      ? stocks.filter((s) => s.interest === 'y')
      : stocks;
    const list = stocksFilteredByInterest.map((s) => s.sector2).filter(Boolean);
    return Array.from(new Set(list)).sort();
  }, [stocks, interestFilter]);

  // 대분류 선택 시 중분류 초기화
  const handleSectorClick = (sector: string) => {
    setSelectedSector(sector);
    setSelectedIndustry('all');
  };

  // 2. 선택된 대분류에 대응하는 중분류(industry2) 고유 목록 자동 추출
  const industries = useMemo(() => {
    const stocksFilteredByInterest = interestFilter === 'y'
      ? stocks.filter((s) => s.interest === 'y')
      : stocks;

    const filteredBySector = selectedSector === 'all'
      ? stocksFilteredByInterest
      : stocksFilteredByInterest.filter((s) => s.sector2 === selectedSector);
    
    const list = filteredBySector.map((s) => s.industry2).filter(Boolean);
    return Array.from(new Set(list)).sort();
  }, [stocks, selectedSector, interestFilter]);

  // Fuse.js 인스턴스 생성 (티커 가중치 0.6, 종목명 가중치 0.4, 퍼지 오타 보정 threshold 0.35)
  const fuse = useMemo(() => {
    return new Fuse(stocks, {
      keys: [
        { name: 'ticker', weight: 0.6 },
        { name: 'name', weight: 0.4 },
      ],
      threshold: 0.35,
      ignoreLocation: true,
      minMatchCharLength: 1,
    });
  }, [stocks]);

  // 3. 필터링된 주식 목록 (Fuse.js 지능형 퍼지 검색 및 티커/종목명 동시 지원)
  const filteredStocks = useMemo(() => {
    const term = searchTerm.trim();

    // 검색어가 있을 경우: Fuse.js 퍼지 검색 우선 실행하여 관련도 순으로 정렬된 후보군 추출
    let candidateStocks: StockWithPrice[];
    if (term) {
      const fuseResults = fuse.search(term);
      candidateStocks = fuseResults.map((r) => r.item);
    } else {
      candidateStocks = stocks;
    }

    // 대분류, 중분류, 관심 필터 적용
    return candidateStocks.filter((stock) => {
      const matchInterest = interestFilter === 'all' || stock.interest === 'y';
      const matchSector = selectedSector === 'all' || stock.sector2 === selectedSector;
      const matchIndustry = selectedIndustry === 'all' || stock.industry2 === selectedIndustry;
      return matchInterest && matchSector && matchIndustry;
    });
  }, [stocks, fuse, selectedSector, selectedIndustry, interestFilter, searchTerm]);

  // 4. 정렬 로직 적용
  const sortedStocks = useMemo(() => {
    const term = searchTerm.trim();
    // 검색어가 입력되어 있을 때는 Fuse.js가 산출한 검색 일치도(Relevance) 순서를 최우선 보존
    if (term) {
      return filteredStocks;
    }

    const listCopy = [...filteredStocks];
    listCopy.sort((a, b) => {
      const valA = a[sortColumn as keyof StockWithPrice];
      const valB = b[sortColumn as keyof StockWithPrice];

      // null 또는 undefined 값 처리 (하단 정렬)
      if (valA === null || valA === undefined) return 1;
      if (valB === null || valB === undefined) return -1;

      // 숫자 정렬
      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortDirection === 'asc' ? valA - valB : valB - valA;
      }

      // 문자열 정렬
      const strA = String(valA).toLowerCase();
      const strB = String(valB).toLowerCase();
      if (strA < strB) return sortDirection === 'asc' ? -1 : 1;
      if (strA > strB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    return listCopy;
  }, [filteredStocks, sortColumn, sortDirection, searchTerm]);

  // 점진적 렌더링: 초기 50개 노출 후 스크롤에 따라 50개씩 자연스럽게 확장
  const [visibleCount, setVisibleCount] = useState(50);
  const loaderRef = useRef<HTMLDivElement>(null);

  // 검색어나 정렬/필터 조건 변경 시 노출 개수를 50개로 리셋
  useEffect(() => {
    setVisibleCount(50);
  }, [interestFilter, selectedSector, selectedIndustry, selectedPeriod, searchTerm, sortColumn, sortDirection]);

  // 인피니트 스크롤 IntersectionObserver (400px 전에 미리 다음 50개 로드)
  useEffect(() => {
    const target = loaderRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + 50, sortedStocks.length));
        }
      },
      { rootMargin: '400px' }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [sortedStocks.length]);

  const displayedStocks = useMemo(() => {
    return sortedStocks.slice(0, visibleCount);
  }, [sortedStocks, visibleCount]);

  // 정렬 핸들러
  const handleSort = (column: keyof StockWithPrice) => {
    if (sortColumn === column) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(column);
      setSortDirection('desc'); // 새로운 정렬 기준 설정 시 내림차순(desc)이 기본값이 되도록 설정
    }
  };

  // 기간별 성과 선택 시 정렬 동조 핸들러
  const handlePeriodChange = (period: '1w' | '5w' | '20w' | '60w' | '120w') => {
    setSelectedPeriod(period);
    setSortColumn(`yield_${period}` as keyof StockWithPrice);
    setSortDirection('desc');
  };

  // 정렬 화살표 아이콘 렌더링 (헤더 2단 구조 및 화이트 톤)
  const renderSortIcon = (column: keyof StockWithPrice) => {
    if (sortColumn !== column) return <span className="text-white/40 text-[10px] select-none">↕</span>;
    return sortDirection === 'asc' ? (
      <span className="text-white text-[10px] select-none">▲</span>
    ) : (
      <span className="text-white text-[10px] select-none">▼</span>
    );
  };

  // 수익률 포맷 및 색상
  const getYieldStyle = (val: number | null) => {
    if (val === null || val === undefined) return { colorClass: 'text-gray-400', text: '-' };
    const formatted = `${val > 0 ? '+' : ''}${val.toFixed(1)}%`;
    if (val > 0) return { colorClass: 'text-[#007C1F] font-bold', text: formatted };
    if (val < 0) return { colorClass: 'text-[#D60016] font-bold', text: formatted };
    return { colorClass: 'text-gray-900', text: formatted };
  };

  // 행 클릭 시 상세 페이지 이동 제어 (비회원/무료회원도 상세 페이지의 안내 뷰포트로 이동)
  const handleRowClick = (ticker: string) => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('yourpb_last_list_path', '/stock');
      sessionStorage.setItem('yourpb_last_list_url_/stock', getFilterUrl());
    }
    router.push(`/stock/${ticker}`);
  };

  return (
    <div className="space-y-8">
      {/* 1. 필터 컨트롤 영역 (ETF 페이지 Filter 디자인 통일) */}
      <div className="bg-box-bg p-6 rounded-none border border-t-[#000000] border-b-[#000000] border-l-white border-r-white space-y-6">
        {/* 0단계: 유니버스 전체 vs 관심만 토글 (최상단 배치) */}
        <div className="flex justify-start">
          <div className="inline-flex rounded-none bg-box-bg border border-t-[#000000] border-b-[#000000] border-l-white border-r-white p-1 shadow-xs select-none">
            <button
              type="button"
              onClick={() => {
                setInterestFilter('all');
                setSelectedSector('all');
                setSelectedIndustry('all');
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
                setSelectedSector('all');
                setSelectedIndustry('all');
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

        {/* 1단계: 대분류 */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 border-t border-dark-surface pt-4">
          <span className="text-xs text-[#000000] font-bold uppercase tracking-wider w-20">대분류</span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleSectorClick('all')}
              className={`px-4 py-1.5 rounded-none text-xs font-bold transition-all cursor-pointer border ${
                selectedSector === 'all'
                  ? 'bg-dark-surface text-white border-dark-surface shadow-md'
                  : 'bg-white text-gray-800 border-black/20 hover:bg-black/5 shadow-sm'
              }`}
            >
              전체
            </button>
            {sectors.map((sector) => (
              <button
                type="button"
                key={sector}
                onClick={() => handleSectorClick(sector)}
                className={`px-4 py-1.5 rounded-none text-xs font-bold transition-all cursor-pointer border ${
                  selectedSector === sector
                    ? 'bg-dark-surface text-white border-dark-surface shadow-md'
                    : 'bg-white text-gray-800 border-black/20 hover:bg-black/5 shadow-sm'
                }`}
              >
                {sector}
              </button>
            ))}
          </div>
        </div>

        {/* 2단계: 중분류 */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 border-t border-dark-surface pt-4">
          <label htmlFor="industry-select" className="text-xs text-[#000000] font-bold uppercase tracking-wider w-20">
            중분류
          </label>
          <div className="relative w-full sm:max-w-xs">
            <select
              id="industry-select"
              value={selectedIndustry}
              onChange={(e) => setSelectedIndustry(e.target.value)}
              className="w-full px-4 py-2 text-xs font-bold bg-white text-gray-800 border border-black/20 rounded-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-black appearance-none"
            >
              <option value="all">전체</option>
              {industries.map((industry) => (
                <option key={industry} value={industry}>
                  {industry}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
              </svg>
            </div>
          </div>
        </div>

        {/* 3단계: 종목명 또는 티커 검색 */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 border-t border-dark-surface pt-4">
          <label htmlFor="search-input" className="text-xs text-[#000000] font-bold uppercase tracking-wider shrink-0">
            종목명 또는 티커 검색
          </label>
          <div className="relative w-full sm:max-w-md">
            <input
              id="search-input"
              type="text"
              placeholder="종목명 또는 티커(AAPL, MSFT 등)를 입력하세요..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 text-xs bg-white border border-black/20 rounded-none focus:outline-none focus:ring-1 focus:ring-black placeholder:text-gray-400 font-bold"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-gray-600 text-xs font-bold cursor-pointer"
              >
                비우기
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. 검색 결과 요약 및 표 영역 */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-0 sm:px-2">
          <div className="flex flex-col space-y-1 min-w-0">
            <span className="text-xs text-gray-500 font-semibold select-none">
              검색 결과: <strong className="text-gray-900 text-sm font-extrabold">{sortedStocks.length}</strong>개 종목
            </span>
            <p className="text-[11px] text-gray-400 font-medium select-none break-keep leading-relaxed">
              종목명 왼쪽 하트<Heart className="inline-block w-3 h-3 fill-[#dc2626] text-[#dc2626] align-text-bottom mx-0.5" />를 클릭해 나만의 관심 주식을 관리해 보세요. 상단 &apos;관심만&apos; 버튼을 클릭하면 관심 주식만 나타납니다.
            </p>
          </div>
          <div className="flex items-center flex-wrap gap-3 shrink-0">
            {!isPremium && (
              <span className="inline-flex items-center gap-1 text-[10px] text-[#EA580C] font-bold bg-[#EA580C]/10 border border-[#EA580C]/20 px-2 py-0.5 rounded-full select-none whitespace-nowrap">
                <Lock className="w-3 h-3 text-[#EA580C]" />
                Premium
              </span>
            )}
            
            {/* 기간별 성과 목록상자 */}
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-bold text-gray-700 shrink-0 whitespace-nowrap">기간별 성과 선택</span>
              <div className="relative">
                <select
                  value={selectedPeriod}
                  onChange={(e) => handlePeriodChange(e.target.value as '1w' | '5w' | '20w' | '60w' | '120w')}
                  className="appearance-none bg-white text-gray-800 border border-dark-surface rounded-none py-1.5 px-3 pr-8 text-xs font-bold focus:outline-hidden focus:ring-1 focus:ring-black cursor-pointer shadow-xs select-none"
                >
                  <option value="1w">1주</option>
                  <option value="5w">5주</option>
                  <option value="20w">20주</option>
                  <option value="60w">60주</option>
                  <option value="120w">120주</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {sortedStocks.length > 0 ? (
          <div className="ui-table-wrap">
            <table className="w-full text-left border-collapse text-xs font-sans table-fixed">
              <thead>
                <tr className="bg-dark-surface text-white font-bold text-xs uppercase tracking-wider select-none">
                  <th
                    onClick={() => handleSort('name')}
                    className="py-2.5 px-3 sm:px-6 cursor-pointer hover:bg-dark-surface-hover transition-colors"
                  >
                    <div className="flex flex-col items-start leading-tight">
                      <span>종목명</span>
                      <span className="leading-none mt-1">{renderSortIcon('name')}</span>
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort(`yield_${selectedPeriod}` as keyof StockWithPrice)}
                    className="py-2.5 px-2 sm:px-6 text-right cursor-pointer hover:bg-dark-surface-hover transition-colors w-20 sm:w-28"
                  >
                    <div className="flex flex-col items-end leading-tight">
                      <span className="whitespace-nowrap">수익률</span>
                      <span className="leading-none mt-1">{renderSortIcon(`yield_${selectedPeriod}` as keyof StockWithPrice)}</span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/15 text-xs text-gray-900 font-sans">
                {displayedStocks.map((stock) => {
                  const periodYield = stock[`yield_${selectedPeriod}` as keyof StockWithPrice] as number | null;
                  const yieldStyle = getYieldStyle(periodYield);
                  const isWished = stock.interest === 'y';

                   return (
                      <tr
                        key={stock.ticker}
                        onClick={() => handleRowClick(stock.ticker)}
                        onMouseEnter={() => router.prefetch(`/stock/${stock.ticker}`)}
                        className="even:bg-[#FAF9F5] hover:bg-brand-surface/50 transition-colors cursor-pointer group"
                      >
                       <td className="py-2.5 px-3 sm:px-6 align-middle" title={`${stock.name} (${stock.ticker})`}>
                         <div className="flex items-center gap-2.5">
                           <button
                             type="button"
                             onClick={(e) => handleToggleInterest(e, stock.ticker, stock.interest)}
                             className="focus:outline-hidden cursor-pointer p-1 hover:bg-black/5 rounded-full transition-colors shrink-0"
                             title={isWished ? "찜 해제" : "찜하기"}
                           >
                             <Heart
                               className={`w-4 h-4 transition-colors duration-150 ${
                                 isWished
                                   ? 'fill-[#dc2626] text-[#dc2626]'
                                   : 'text-gray-300 hover:text-[#dc2626]'
                               }`}
                             />
                           </button>
                           <div className="flex flex-col min-w-0">
                             <div className="flex items-center gap-1.5 min-w-0">
                               <span className="font-semibold text-gray-900 text-xs sm:text-sm truncate">{stock.name}</span>
                               {!isPremium && (
                                 <Lock className="w-3 h-3 text-[#EA580C]/60 shrink-0" />
                               )}
                             </div>
                             <span className="text-[10px] sm:text-[11px] font-mono text-gray-400 font-normal tracking-wide">
                               {stock.ticker}
                             </span>
                           </div>
                         </div>
                       </td>
                       <td className={`py-2.5 px-2 sm:px-6 text-right align-middle whitespace-nowrap tabular-nums ${yieldStyle.colorClass}`}>
                         {yieldStyle.text}
                       </td>
                     </tr>
                  );
                })}
              </tbody>
            </table>
            {visibleCount < sortedStocks.length && (
              <div ref={loaderRef} className="py-3 text-center text-xs text-gray-400 font-sans font-medium select-none">
                다음 종목 불러오는 중...
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 bg-white border border-black/10 rounded-none text-center shadow-xs">
            <span className="text-sm text-gray-400 font-semibold">
              필터에 해당하는 주식 종목이 존재하지 않습니다.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

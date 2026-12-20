'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  createChart,
  ColorType,
  CandlestickSeries,
  LineSeries,
  LineStyle,
  CrosshairMode,
  createSeriesMarkers,
  type IChartApi,
  type ISeriesApi,
  type ISeriesMarkersPluginApi,
  type SeriesMarker,
  type Time,
} from 'lightweight-charts';
import {
  Play,
  Pause,
  RotateCcw,
  StepForward,
  Eye,
  EyeOff,
  TrendingUp,
  TrendingDown,
  Newspaper,
} from 'lucide-react';
import { toast } from 'sonner';
import { THEME_COLORS } from '@/config/theme';
import {
  SIMULATOR_CATEGORIES,
  ALL_SIMULATOR_ETFS,
} from '@/data/simulator-universe';
import {
  SIMULATOR_EVENTS,
  type MacroNewsEvent,
} from '@/data/simulator-events';

interface MacroSnapshot {
  tnx: number | null;
  irx: number | null;
  spread: number | null;
  vix: number | null;
  dxy: number | null;
  oil: number | null;
  usdkrw: number | null;
}

interface SimBar {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  ma5: number | null;
  ma20: number | null;
  spreadPct: number | null;
  dd52w: number;
  signal: 'golden' | 'dead' | 'na';
  macro: MacroSnapshot;
}

interface TradeRecord {
  type: 'BUY' | 'SELL';
  date: string;
  price: number;
  shares: number;
  ratioPct: number;
  valueKrw: number;
  returnPct?: number;
  signal: 'golden' | 'dead' | 'na';
  spreadPct: number | null;
  vix: number | null;
}

const INITIAL_CAPITAL_KRW = 10_000_000;
const ORDER_RATIOS: (25 | 50 | 100)[] = [25, 50, 100];
const SPEED_OPTIONS: { label: string; ms: number }[] = [
  { label: '느리게 (4초)', ms: 4000 },
  { label: '보통 (2.5초)', ms: 2500 },
  { label: '빠르게 (1.2초)', ms: 1200 },
];

function formatKrw(num: number): string {
  return `${Math.round(num).toLocaleString('ko-KR')}원`;
}

function getTrendBadge(spreadPct: number | null): {
  label: string;
  cls: string;
} {
  if (spreadPct === null) {
    return { label: '산출 중', cls: 'bg-gray-100 text-gray-600 border-black/10' };
  }
  if (spreadPct >= 3.0) {
    return {
      label: `단기 과열 (+${spreadPct.toFixed(1)}%)`,
      cls: 'bg-[#FFF7ED] text-[#9A3412] border-[#EA580C]/40',
    };
  }
  if (spreadPct >= 0.0) {
    return {
      label: `상승 유지 (+${spreadPct.toFixed(1)}%)`,
      cls: 'bg-orange-50 text-[#C2410C] border-[#EA580C]/30',
    };
  }
  if (spreadPct >= -3.0) {
    return {
      label: `조정 경계 (${spreadPct.toFixed(1)}%)`,
      cls: 'bg-gray-100 text-gray-800 border-black/15',
    };
  }
  return {
    label: `과매도 침체 (${spreadPct.toFixed(1)}%)`,
    cls: 'bg-[#222222] text-white border-[#111111]',
  };
}

export default function SimulatorClient() {
  const [selectedCat, setSelectedCat] = useState<string>('market');
  const [selectedTicker, setSelectedTicker] = useState<string>('SPY');
  const [startYear, setStartYear] = useState<number>(2022);
  const [isBlindMode, setIsBlindMode] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(2500);
  const [pauseOnNews, setPauseOnNews] = useState<boolean>(true);

  const [bars, setBars] = useState<SimBar[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [startIdx, setStartIdx] = useState<number>(0);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isFinished, setIsFinished] = useState<boolean>(false);

  // 포트폴리오 상태 (초기 시드 1,000만 원)
  const [cashKrw, setCashKrw] = useState<number>(INITIAL_CAPITAL_KRW);
  const [shares, setShares] = useState<number>(0);
  const [orderRatio, setOrderRatio] = useState<25 | 50 | 100>(50);
  const [avgBuyPrice, setAvgBuyPrice] = useState<number | null>(null);
  const [trades, setTrades] = useState<TradeRecord[]>([]);
  const [peakEquity, setPeakEquity] = useState<number>(INITIAL_CAPITAL_KRW);
  const [maxDrawdownPct, setMaxDrawdownPct] = useState<number>(0);

  // 뉴스 이벤트
  const [triggeredEvents, setTriggeredEvents] = useState<
    (MacroNewsEvent & { barDate: string })[]
  >([]);
  const [showAllNews, setShowAllNews] = useState<boolean>(false);
  const seenEventDatesRef = useRef<Set<string>>(new Set());

  // 차트 refs
  const chartContainerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const ma5SeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const ma20SeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const markersPluginRef = useRef<ISeriesMarkersPluginApi<Time> | null>(null);

  const selectedEtfInfo = useMemo(
    () => ALL_SIMULATOR_ETFS.find((i) => i.ticker === selectedTicker) ?? ALL_SIMULATOR_ETFS[0],
    [selectedTicker]
  );

  // 데이터에 실제 존재하는 연도 목록에서 시작 연도 버튼을 동적 생성 (2020 백필 및 2027+ 자동 확장)
  const availableStartYears = useMemo(() => {
    const years = Array.from(
      new Set(
        bars
          .map((b) => Number(b.date.slice(0, 4)))
          .filter((y) => Number.isFinite(y) && y >= 2022)
      )
    ).sort((a, b) => a - b);
    return years.length > 0 ? years : [2022, 2023, 2024, 2025, 2026];
  }, [bars]);

  // 데이터 로드
  const loadTickerData = useCallback(async (ticker: string) => {
    setIsLoading(true);
    setErrorMsg(null);
    setIsPlaying(false);
    try {
      const res = await fetch(`/api/simulator?ticker=${encodeURIComponent(ticker)}`);
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.bars) || data.bars.length === 0) {
        throw new Error(data.error || '데이터를 불러오지 못했습니다.');
      }
      setBars(data.bars);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : '알 수 없는 오류');
      setBars([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTickerData(selectedTicker);
  }, [selectedTicker, loadTickerData]);

  // 시뮬레이션 리셋
  const resetSimulation = useCallback(
    (sourceBars: SimBar[], targetYear: number) => {
      if (sourceBars.length === 0) return;
      const targetStr = `${targetYear}-01-01`;
      let idx = sourceBars.findIndex((b) => b.date >= targetStr);
      if (idx === -1) idx = 0;
      // 이전 문맥 차트를 최소 20주(5/20주 이평 확인용) 확보
      const safeIdx = Math.min(Math.max(idx, Math.min(20, sourceBars.length - 1)), sourceBars.length - 1);
      setStartIdx(safeIdx);
      setCurrentIdx(safeIdx);
      setIsPlaying(false);
      setIsFinished(false);
      setCashKrw(INITIAL_CAPITAL_KRW);
      setShares(0);
      setAvgBuyPrice(null);
      setTrades([]);
      setPeakEquity(INITIAL_CAPITAL_KRW);
      setMaxDrawdownPct(0);
      setTriggeredEvents([]);
      seenEventDatesRef.current = new Set();
    },
    []
  );

  useEffect(() => {
    if (bars.length > 0) {
      resetSimulation(bars, startYear);
    }
  }, [bars, startYear, resetSimulation]);

  // 차트 초기화
  useEffect(() => {
    const el = chartContainerRef.current;
    if (!el) return;

    const chart = createChart(el, {
      width: Math.max(200, Math.floor(el.clientWidth)),
      height: el.clientWidth < 640 ? 230 : 280,
      layout: {
        background: { type: ColorType.Solid, color: '#FFFFFF' },
        textColor: '#4B5563',
        fontFamily: 'Pretendard Variable, Pretendard, sans-serif',
      },
      grid: {
        vertLines: { color: '#F3F4F6' },
        horzLines: { color: '#E5E7EB' },
      },
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: { borderColor: '#E5E7EB' },
      timeScale: {
        borderColor: '#E5E7EB',
        rightOffset: 4,
        timeVisible: false,
      },
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: THEME_COLORS.chartUp,
      downColor: THEME_COLORS.chartDown,
      borderUpColor: THEME_COLORS.chartUpBorder,
      borderDownColor: THEME_COLORS.chartDownBorder,
      wickUpColor: THEME_COLORS.chartUp,
      wickDownColor: THEME_COLORS.chartDown,
    });

    const ma5Series = chart.addSeries(LineSeries, {
      color: THEME_COLORS.chartUp,
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: false,
    });

    const ma20Series = chart.addSeries(LineSeries, {
      color: '#4B5563',
      lineWidth: 1,
      lineStyle: LineStyle.Dashed,
      priceLineVisible: false,
      lastValueVisible: false,
    });

    const markersPlugin = createSeriesMarkers(candleSeries, []);

    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;
    ma5SeriesRef.current = ma5Series;
    ma20SeriesRef.current = ma20Series;
    markersPluginRef.current = markersPlugin;

    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w) {
        chart.applyOptions({
          width: Math.max(200, Math.floor(w)),
          height: w < 640 ? 230 : 280,
        });
      }
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      chart.remove();
      chartRef.current = null;
      candleSeriesRef.current = null;
      ma5SeriesRef.current = null;
      ma20SeriesRef.current = null;
      markersPluginRef.current = null;
    };
  }, [isLoading]);

  // 현재 주차까지 차트 데이터 & 마커 업데이트 (스포일러 0%)
  useEffect(() => {
    if (!candleSeriesRef.current || bars.length === 0) return;
    const visibleBars = bars.slice(0, currentIdx + 1);
    candleSeriesRef.current.setData(
      visibleBars.map((b) => ({
        time: b.date as Time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
      }))
    );
    ma5SeriesRef.current?.setData(
      visibleBars
        .filter((b) => b.ma5 !== null)
        .map((b) => ({ time: b.date as Time, value: b.ma5! }))
    );
    ma20SeriesRef.current?.setData(
      visibleBars
        .filter((b) => b.ma20 !== null)
        .map((b) => ({ time: b.date as Time, value: b.ma20! }))
    );

    const markers: SeriesMarker<Time>[] = trades.map((tr) => ({
      time: tr.date as Time,
      position: tr.type === 'BUY' ? 'belowBar' : 'aboveBar',
      color: tr.type === 'BUY' ? '#EA580C' : '#111111',
      shape: tr.type === 'BUY' ? 'arrowUp' : 'arrowDown',
      text: tr.type === 'BUY' ? '매수' : '매도',
    }));
    markersPluginRef.current?.setMarkers(markers);

    chartRef.current?.timeScale().scrollToRealTime();
  }, [bars, currentIdx, trades, isLoading]);

  // 1주 진행 로직 + 뉴스 자동 감지
  const stepOneWeek = useCallback(() => {
    setCurrentIdx((prev) => {
      if (bars.length === 0 || prev >= bars.length - 1) {
        setIsPlaying(false);
        setIsFinished(true);
        return prev;
      }
      const next = prev + 1;
      const prevDate = bars[prev].date;
      const nextDate = bars[next].date;

      // 구간(prevDate, nextDate] 에 해당하는 핵심 매크로 뉴스 감지
      const matched = SIMULATOR_EVENTS.filter(
        (ev) =>
          ev.date > prevDate &&
          ev.date <= nextDate &&
          !seenEventDatesRef.current.has(ev.date)
      );
      if (matched.length > 0) {
        for (const ev of matched) {
          seenEventDatesRef.current.add(ev.date);
        }
        setTriggeredEvents((old) => [
          ...matched.map((ev) => ({ ...ev, barDate: nextDate })).reverse(),
          ...old,
        ]);
        if (pauseOnNews) {
          setIsPlaying(false);
          toast.info(`[핵심 뉴스] ${matched[0].title}`, {
            description: '중요 이벤트 발생으로 자동 일시정지되었습니다.',
          });
        }
      }

      if (next >= bars.length - 1) {
        setIsPlaying(false);
        setIsFinished(true);
      }
      return next;
    });
  }, [bars, pauseOnNews]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(stepOneWeek, speedMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, speedMs, stepOneWeek]);

  // 실시간 평가금액 / MDD 추적
  const currentBar = bars[currentIdx] ?? null;
  const startBar = bars[startIdx] ?? null;
  const holdingValueKrw = shares > 0 && currentBar ? shares * currentBar.close : 0;
  const totalEquityKrw = cashKrw + holdingValueKrw;
  const totalReturnPct = ((totalEquityKrw / INITIAL_CAPITAL_KRW) - 1) * 100;
  const buyAndHoldReturnPct =
    startBar && currentBar && startBar.close > 0
      ? ((currentBar.close / startBar.close) - 1) * 100
      : 0;
  const alphaPct = totalReturnPct - buyAndHoldReturnPct;

  useEffect(() => {
    if (totalEquityKrw > peakEquity) {
      setPeakEquity(totalEquityKrw);
    } else if (peakEquity > 0) {
      const dd = ((totalEquityKrw / peakEquity) - 1) * 100;
      if (dd < maxDrawdownPct) {
        setMaxDrawdownPct(dd);
      }
    }
  }, [totalEquityKrw, peakEquity, maxDrawdownPct]);

  // 분할 매수 (25% / 50% / 100%)
  const handleBuy = () => {
    if (!currentBar || cashKrw < 100) return;
    const spendKrw = orderRatio === 100 ? cashKrw : cashKrw * (orderRatio / 100);
    const addedShares = spendKrw / currentBar.close;
    const newShares = shares + addedShares;
    const newAvgPrice =
      newShares > 0
        ? (((avgBuyPrice ?? currentBar.close) * shares) + (currentBar.close * addedShares)) / newShares
        : currentBar.close;
    const remainCash = orderRatio === 100 ? 0 : Math.max(0, cashKrw - spendKrw);

    setShares(newShares);
    setAvgBuyPrice(newAvgPrice);
    setCashKrw(remainCash);
    setTrades((old) => [
      ...old,
      {
        type: 'BUY',
        date: currentBar.date,
        price: currentBar.close,
        shares: addedShares,
        ratioPct: orderRatio,
        valueKrw: spendKrw,
        signal: currentBar.signal,
        spreadPct: currentBar.spreadPct,
        vix: currentBar.macro.vix,
      },
    ]);
    toast.success(`${orderRatio}% 분할 매수 ($${currentBar.close.toFixed(2)})`);
  };

  // 분할 매도 (25% / 50% / 100%)
  const handleSell = () => {
    if (!currentBar || shares <= 0) return;
    const sellShares = orderRatio === 100 ? shares : shares * (orderRatio / 100);
    const proceeds = sellShares * currentBar.close;
    const retPct =
      avgBuyPrice && avgBuyPrice > 0
        ? ((currentBar.close / avgBuyPrice) - 1) * 100
        : 0;
    const remainShares = orderRatio === 100 ? 0 : Math.max(0, shares - sellShares);

    setCashKrw((prev) => prev + proceeds);
    setShares(remainShares);
    if (remainShares <= 1e-8) {
      setShares(0);
      setAvgBuyPrice(null);
    }
    setTrades((old) => [
      ...old,
      {
        type: 'SELL',
        date: currentBar.date,
        price: currentBar.close,
        shares: sellShares,
        ratioPct: orderRatio,
        valueKrw: proceeds,
        returnPct: retPct,
        signal: currentBar.signal,
        spreadPct: currentBar.spreadPct,
        vix: currentBar.macro.vix,
      },
    ]);
    toast.success(`${orderRatio}% 분할 매도 (${retPct >= 0 ? '+' : ''}${retPct.toFixed(1)}%)`);
  };

  // 행동재무학 편향 자동 피드백 계산
  const behaviorInsights = useMemo(() => {
    if (!isFinished) return [];
    const insights: { bias: string; detail: string }[] = [];
    const buys = trades.filter((t) => t.type === 'BUY');
    const sells = trades.filter((t) => t.type === 'SELL');
    const chasedBuys = buys.filter((t) => (t.spreadPct ?? 0) >= 3.0);
    const panicSells = sells.filter((t) => (t.spreadPct ?? 0) <= -3.0 || (t.vix ?? 0) >= 28);
    const lossSells = sells.filter((t) => (t.returnPct ?? 0) < 0);
    const goldenBuys = buys.filter((t) => t.signal === 'golden');

    if (trades.length === 0) {
      insights.push({
        bias: '현상유지 편향',
        detail: '전체 기간 동안 매매가 없었습니다. 명확한 진입 기준을 세워 소액 분할 매수부터 연습해 보세요.',
      });
    }
    if (chasedBuys.length > 0) {
      insights.push({
        bias: '포모(FOMO) · 추격 매수 주의',
        detail: `단기 과열(+3% 이상) 구간에서 매수 ${chasedBuys.length}회가 감지되었습니다. 조정 경계 구간까지 분할 대기가 유리합니다.`,
      });
    }
    if (panicSells.length > 0) {
      insights.push({
        bias: '손실회피 · 공포 투매 경향',
        detail: `과매도(-3% 이하) 또는 VIX 28 이상 공포 구간에서 매도 ${panicSells.length}회가 있었습니다.`,
      });
    }
    if (trades.length >= 10) {
      insights.push({
        bias: '과잉 확신 · 잦은 매매 주의',
        detail: `총 ${trades.length}회 매매가 발생했습니다. 5/20주 시그널이 전환될 때만 움직이면 수수료와 심리 소모를 줄일 수 있습니다.`,
      });
    }
    if (goldenBuys.length > 0 && chasedBuys.length === 0) {
      insights.push({
        bias: '규율 있는 추세 대응',
        detail: '과열 추격 없이 5/20주 골든 시그널 구간에서 차분하게 진입했습니다.',
      });
    }
    if (lossSells.length === 0 && sells.length > 0 && insights.length === 0) {
      insights.push({
        bias: '안정적 익절 관리',
        detail: '손실 확정 매도 없이 모든 매도를 플러스 수익률로 마무리했습니다.',
      });
    }
    if (insights.length === 0) {
      insights.push({
        bias: '균형 잡힌 매매 패턴',
        detail: '뚜렷한 감정적 쏠림 없이 안정적으로 시뮬레이션을 마쳤습니다.',
      });
    }
    return insights;
  }, [isFinished, trades]);

  const handleRandomBlind = () => {
    const randEtf = ALL_SIMULATOR_ETFS[Math.floor(Math.random() * ALL_SIMULATOR_ETFS.length)];
    const candidateYears =
      availableStartYears.length > 1
        ? availableStartYears.slice(0, -1)
        : availableStartYears;
    const randYear = candidateYears[Math.floor(Math.random() * candidateYears.length)];
    setIsBlindMode(true);
    setSelectedCat(randEtf.category);
    setStartYear(randYear);
    setSelectedTicker(randEtf.ticker);
    toast.info('블라인드 랜덤 도전 시작! 종목명과 연도를 가렸습니다.');
  };

  const activeCategoryItems =
    SIMULATOR_CATEGORIES.find((c) => c.key === selectedCat)?.items ?? [];
  const trendBadge = getTrendBadge(currentBar?.spreadPct ?? null);
  const progressPct =
    bars.length > startIdx + 1
      ? Math.round(((currentIdx - startIdx) / (bars.length - 1 - startIdx)) * 100)
      : 0;
  const hideIdentity = isBlindMode && !isFinished;

  const latestEvent = triggeredEvents[0] ?? null;
  const pastEvents = triggeredEvents.slice(1);
  const isBuyDisabled = isLoading || !currentBar || cashKrw < 100 || isFinished;
  const isSellDisabled = isLoading || !currentBar || shares <= 0;

  return (
    <div className="mx-auto max-w-6xl w-full overflow-x-hidden px-3 sm:px-6 lg:px-8 pt-22 sm:pt-24 pb-28 space-y-3">
      {/* 페이지 헤더 (슬림) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-black/10 pb-2.5 min-w-0">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-gray-900 select-none">
            ETF 투자 시뮬레이터
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-gray-600 break-keep">
            36종 ETF · 매크로 · 월별 핵심 뉴스 · 5/20주 시그널 실전 훈련
          </p>
        </div>
        <div className="grid grid-cols-2 sm:flex gap-2 w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={handleRandomBlind}
            className="w-full sm:w-auto min-h-[40px] px-3 ui-btn-dark text-xs whitespace-nowrap"
          >
            블라인드 도전
          </button>
          <button
            type="button"
            onClick={() => setIsBlindMode((v) => !v)}
            className="w-full sm:w-auto min-h-[40px] px-3 ui-btn-outline text-xs whitespace-nowrap"
          >
            {isBlindMode ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>{isBlindMode ? '종목 공개' : '블라인드'}</span>
          </button>
        </div>
      </div>

      {/* 1. ETF 종목 & 시작 연도 선택기 (최상단) */}
      <section className="ui-card p-3 space-y-2 min-w-0 overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 min-w-0">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 max-w-full">
            {SIMULATOR_CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setSelectedCat(cat.key)}
                className={`min-h-[34px] px-2.5 py-1 text-xs font-bold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedCat === cat.key
                    ? 'bg-dark-surface text-white border-dark-surface'
                    : 'bg-white text-gray-700 border-black/15 hover:border-brand'
                }`}
              >
                {cat.label} ({cat.items.length})
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 overflow-x-auto max-w-full">
            <span className="text-[11px] font-bold text-gray-500 whitespace-nowrap shrink-0 mr-1">
              시작:
            </span>
            {availableStartYears.map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setStartYear(yr)}
                className={`min-h-[32px] px-2 py-1 text-xs font-bold border tabular-nums whitespace-nowrap shrink-0 cursor-pointer ${
                  startYear === yr
                    ? 'bg-brand text-white border-brand'
                    : 'bg-white text-gray-700 border-black/15 hover:border-brand'
                }`}
              >
                {yr}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-0.5">
          {activeCategoryItems.map((item) => {
            const isSel = selectedTicker === item.ticker;
            return (
              <button
                key={item.ticker}
                type="button"
                onClick={() => {
                  setIsBlindMode(false);
                  setSelectedTicker(item.ticker);
                }}
                className={`min-h-[34px] px-2.5 py-1 text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSel
                    ? 'bg-brand-surface border-brand text-brand-dark'
                    : 'bg-white border-black/10 text-gray-700 hover:border-brand/50'
                }`}
              >
                {item.ticker}{' '}
                <span className="font-medium text-[11px] opacity-80">
                  {item.name.split('(')[0].trim()}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. 당시 매크로 신호 (초슬림 3열×2줄 / 데스크톱 6열 1줄 스트립) */}
      <section className="ui-card px-3 py-2 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-bold text-gray-700">
            당시 매크로 신호
          </span>
          <span className="text-[11px] font-bold text-brand-dark bg-brand-surface border border-brand/30 px-2 py-0.5 rounded-full tabular-nums whitespace-nowrap">
            {hideIdentity ? `WEEK ${currentIdx - startIdx + 1}` : currentBar?.date || '-'}
          </span>
        </div>
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-1.5 text-center">
          {[
            {
              label: '10Y금리',
              value: currentBar?.macro.tnx !== null && currentBar?.macro.tnx !== undefined ? `${currentBar.macro.tnx.toFixed(2)}%` : '-',
              warn: (currentBar?.macro.tnx ?? 0) >= 4.5,
            },
            {
              label: '금리차',
              value: currentBar?.macro.spread !== null && currentBar?.macro.spread !== undefined ? `${currentBar.macro.spread >= 0 ? '+' : ''}${currentBar.macro.spread.toFixed(2)}` : '-',
              warn: (currentBar?.macro.spread ?? 0) < 0,
            },
            {
              label: 'VIX',
              value: currentBar?.macro.vix !== null && currentBar?.macro.vix !== undefined ? `${currentBar.macro.vix.toFixed(1)}` : '-',
              warn: (currentBar?.macro.vix ?? 0) >= 25,
            },
            {
              label: 'DXY',
              value: currentBar?.macro.dxy !== null && currentBar?.macro.dxy !== undefined ? `${currentBar.macro.dxy.toFixed(1)}` : '-',
              warn: (currentBar?.macro.dxy ?? 0) >= 106,
            },
            {
              label: 'WTI',
              value: currentBar?.macro.oil !== null && currentBar?.macro.oil !== undefined ? `$${currentBar.macro.oil.toFixed(0)}` : '-',
              warn: (currentBar?.macro.oil ?? 0) >= 90,
            },
            {
              label: '원/달러',
              value: currentBar?.macro.usdkrw ? `${currentBar.macro.usdkrw.toLocaleString()}` : '-',
              warn: (currentBar?.macro.usdkrw ?? 0) >= 1380,
            },
          ].map((m) => (
            <div
              key={m.label}
              className={`px-1.5 py-1 border min-w-0 flex items-center justify-between gap-1 ${
                m.warn
                  ? 'bg-brand-surface border-brand/40'
                  : 'bg-[#FAF9F5] border-black/10'
              }`}
            >
              <span className="text-[10px] font-medium text-gray-500 whitespace-nowrap truncate">
                {m.label}
              </span>
              <span
                className={`text-[11px] font-black tabular-nums whitespace-nowrap ${
                  m.warn ? 'text-brand-dark' : 'text-gray-900'
                }`}
              >
                {m.value}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. 당시 핵심 뉴스 (차트 바로 위 1건 강조 + 이전 뉴스 접이식) */}
      <section className="ui-card px-3 py-2.5 min-w-0 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <Newspaper className="h-3.5 w-3.5 text-brand shrink-0" />
            <span className="text-xs font-bold text-gray-900 whitespace-nowrap">
              핵심 뉴스
            </span>
          </div>
          {pastEvents.length > 0 && (
            <button
              type="button"
              onClick={() => setShowAllNews((v) => !v)}
              className="text-[11px] font-bold text-brand-dark hover:underline cursor-pointer whitespace-nowrap"
            >
              {showAllNews ? '이전 뉴스 접기' : `이전 뉴스 (${pastEvents.length}건)`}
            </button>
          )}
        </div>

        {!latestEvent ? (
          <p className="text-xs text-gray-500 break-keep">
            하단 [시작]을 누르면 월별 핵심 매크로 뉴스가 이곳에 표시됩니다.
          </p>
        ) : (
          <div
            className={`px-2.5 py-2 border text-xs ${
              latestEvent.impact === 'bull'
                ? 'bg-brand-surface border-brand/35'
                : latestEvent.impact === 'bear'
                ? 'bg-gray-100 border-black/15'
                : 'bg-[#FAF9F5] border-black/10'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="font-bold text-gray-900 break-keep min-w-0">
                <span className="text-brand-dark mr-1">[{latestEvent.tag}]</span>
                {latestEvent.title}
              </div>
              {!hideIdentity && (
                <span className="text-[10px] text-gray-500 tabular-nums whitespace-nowrap shrink-0 mt-0.5">
                  {latestEvent.barDate}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-[11px] text-gray-600 leading-snug break-keep">
              {latestEvent.summary}
            </p>
          </div>
        )}

        {showAllNews && pastEvents.length > 0 && (
          <div className="space-y-1.5 max-h-40 overflow-y-auto pt-1 border-t border-black/10">
            {pastEvents.map((ev) => (
              <div key={ev.date} className="text-[11px] flex items-start justify-between gap-2">
                <span className="text-gray-700 break-keep min-w-0">
                  <strong className="text-brand-dark mr-1">[{ev.tag}]</strong>
                  {ev.title}
                </span>
                {!hideIdentity && (
                  <span className="text-[10px] text-gray-400 tabular-nums whitespace-nowrap shrink-0">
                    {ev.barDate}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. 주봉 차트 + 5/20주 시그널 (컴팩트 높이로 한 화면 동시 열람 최적화) */}
      <section className="ui-card p-3 space-y-2 min-w-0 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-gray-900 truncate">
              {hideIdentity
                ? '블라인드 글로벌 ETF'
                : `${selectedEtfInfo.ticker} · ${selectedEtfInfo.name}`}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-1 text-[11px]">
              <span
                className={`px-1.5 py-0.5 font-bold border whitespace-nowrap ${
                  currentBar?.signal === 'golden'
                    ? 'bg-brand-surface text-brand-dark border-brand/40'
                    : 'bg-[#222222] text-white border-[#111111]'
                }`}
              >
                5/20주 {currentBar?.signal === 'golden' ? '골든' : currentBar?.signal === 'dead' ? '데드' : '-'}
              </span>
              <span className={`px-1.5 py-0.5 font-bold border whitespace-nowrap ${trendBadge.cls}`}>
                {trendBadge.label}
              </span>
              <span className="px-1.5 py-0.5 font-bold border border-black/10 bg-[#FAF9F5] text-gray-700 tabular-nums whitespace-nowrap">
                고점 대비 {currentBar ? `${currentBar.dd52w.toFixed(1)}%` : '-'}
              </span>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-base sm:text-lg font-black text-gray-900 tabular-nums leading-tight">
              {currentBar ? `$${currentBar.close.toFixed(2)}` : '-'}
            </div>
            <div className="text-[10px] font-medium text-gray-500 whitespace-nowrap">
              5W(주황) · 20W(점선)
            </div>
          </div>
        </div>

        {/* 차트 캔버스 */}
        <div className="relative w-full h-[230px] sm:h-[280px] border border-black/10 bg-white overflow-hidden">
          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center text-xs text-gray-500">
              주봉 및 매크로 데이터를 불러오는 중...
            </div>
          ) : errorMsg ? (
            <div className="absolute inset-0 flex items-center justify-center text-xs text-red-600 p-4 text-center">
              {errorMsg}
            </div>
          ) : (
            <div ref={chartContainerRef} className="w-full h-full" />
          )}
        </div>

        {/* 진행률 바 + 슬림 속도 옵션 */}
        <div className="space-y-1.5">
          <div className="h-1.5 w-full bg-gray-200 overflow-hidden">
            <div
              className="h-full bg-brand transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="text-gray-500 tabular-nums whitespace-nowrap">
              {Math.max(0, currentIdx - startIdx + 1)}/{Math.max(1, bars.length - startIdx)}주 ({progressPct}%)
            </span>
            <div className="flex flex-wrap items-center gap-1">
              {SPEED_OPTIONS.map((sp) => (
                <button
                  key={sp.ms}
                  type="button"
                  onClick={() => setSpeedMs(sp.ms)}
                  className={`min-h-[28px] px-2 py-0.5 text-[11px] font-bold border whitespace-nowrap cursor-pointer ${
                    speedMs === sp.ms
                      ? 'bg-dark-surface text-white border-dark-surface'
                      : 'bg-white text-gray-700 border-black/15 hover:border-brand'
                  }`}
                >
                  {sp.label}
                </button>
              ))}
              <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-700 ml-1 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={pauseOnNews}
                  onChange={(e) => setPauseOnNews(e.target.checked)}
                  className="accent-brand"
                />
                뉴스 자동정지
              </label>
              <button
                type="button"
                onClick={() => resetSimulation(bars, startYear)}
                className="min-h-[28px] inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold border border-black/15 bg-white text-gray-700 hover:border-brand cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3 w-3" />
                초기화
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. 모의 계좌 (차트 바로 아래) */}
      <section className="ui-card p-3 sm:p-4 space-y-2.5 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-bold text-gray-900">모의 계좌</h2>
          <div className="flex items-center gap-1.5">
            {avgBuyPrice !== null && currentBar && (
              <span className="text-[11px] font-bold text-brand-dark tabular-nums whitespace-nowrap">
                평단 ${avgBuyPrice.toFixed(2)} ({((currentBar.close / avgBuyPrice - 1) * 100 >= 0 ? '+' : '')}
                {((currentBar.close / avgBuyPrice - 1) * 100).toFixed(1)}%)
              </span>
            )}
            <span
              className={`text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${
                shares > 0
                  ? 'bg-brand-surface text-brand-dark border border-brand/30'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              {shares > 0 ? '보유 중' : '현금 100%'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs sm:text-sm">
          <div className="p-2 bg-[#FAF9F5] border border-black/10 min-w-0">
            <div className="text-[10px] text-gray-500">총 평가금액</div>
            <div className="mt-0.5 font-black text-gray-900 tabular-nums truncate">
              {formatKrw(totalEquityKrw)}
            </div>
          </div>
          <div className="p-2 bg-[#FAF9F5] border border-black/10 min-w-0">
            <div className="text-[10px] text-gray-500">누적 수익률</div>
            <div
              className={`mt-0.5 font-black tabular-nums ${
                totalReturnPct >= 0 ? 'text-brand' : 'text-gray-900'
              }`}
            >
              {totalReturnPct >= 0 ? '+' : ''}
              {totalReturnPct.toFixed(1)}%
            </div>
          </div>
          <div className="p-2 bg-[#FAF9F5] border border-black/10 min-w-0">
            <div className="text-[10px] text-gray-500">단순보유 수익률</div>
            <div className="mt-0.5 font-bold text-gray-700 tabular-nums">
              {buyAndHoldReturnPct >= 0 ? '+' : ''}
              {buyAndHoldReturnPct.toFixed(1)}%
            </div>
          </div>
          <div className="p-2 bg-[#FAF9F5] border border-black/10 min-w-0">
            <div className="text-[10px] text-gray-500">최대 낙폭 (MDD)</div>
            <div className="mt-0.5 font-bold text-gray-900 tabular-nums">
              {maxDrawdownPct.toFixed(1)}%
            </div>
          </div>
        </div>

        {/* 주문 비중 선택 */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-gray-600 whitespace-nowrap">
            주문 비중 (하단 버튼 연동)
          </span>
          <div className="grid grid-cols-3 gap-1.5 w-44 sm:w-56 shrink-0">
            {ORDER_RATIOS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setOrderRatio(r)}
                className={`min-h-[34px] text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                  orderRatio === r
                    ? 'bg-dark-surface text-white border-dark-surface'
                    : 'bg-white text-gray-700 border-black/15 hover:border-brand'
                }`}
              >
                {r}%
              </button>
            ))}
          </div>
        </div>

        {trades.length > 0 && (
          <div className="pt-2 border-t border-black/10 space-y-1 max-h-32 overflow-y-auto">
            <div className="text-[11px] font-bold text-gray-500">
              매매 기록 ({trades.length}건)
            </div>
            {[...trades].reverse().map((tr, i) => (
              <div
                key={`${tr.date}-${i}`}
                className="flex items-center justify-between text-xs py-0.5 tabular-nums"
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  <span
                    className={`font-black shrink-0 ${
                      tr.type === 'BUY' ? 'text-brand' : 'text-gray-900'
                    }`}
                  >
                    {tr.ratioPct}% {tr.type === 'BUY' ? '매수' : '매도'}
                  </span>
                  <span className="text-gray-500 truncate">
                    {hideIdentity ? '-' : tr.date}
                  </span>
                </span>
                <span className="font-semibold text-gray-800 shrink-0">
                  ${tr.price.toFixed(2)}
                  {tr.returnPct !== undefined && (
                    <span
                      className={`ml-1.5 font-bold ${
                        tr.returnPct >= 0 ? 'text-brand' : 'text-gray-900'
                      }`}
                    >
                      ({tr.returnPct >= 0 ? '+' : ''}
                      {tr.returnPct.toFixed(1)}%)
                    </span>
                  )}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 종료 성적표 & 행동재무학 편향 피드백 */}
      {isFinished && (
        <section className="ui-card border-2 border-brand p-4 space-y-3 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-base font-bold text-gray-900 break-keep">
                시뮬레이션 최종 성적표 — {selectedEtfInfo.ticker} ({selectedEtfInfo.name})
              </h2>
              <p className="text-sm text-gray-600 mt-0.5 break-keep">
                {alphaPct >= 0
                  ? `단순 보유 대비 +${alphaPct.toFixed(1)}%p 초과 성과를 기록했습니다!`
                  : `단순 보유 대비 ${alphaPct.toFixed(1)}%p 낮았습니다. 매크로·5/20주 시그널을 다시 점검해 보세요.`}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto shrink-0">
              <Link
                href={`/etf/${encodeURIComponent(selectedEtfInfo.ticker)}`}
                className="w-full sm:w-auto min-h-[44px] ui-btn-primary whitespace-nowrap"
              >
                {selectedEtfInfo.ticker} 실전 엑스레이
              </Link>
              <Link
                href="/diagnosis"
                className="w-full sm:w-auto min-h-[44px] ui-btn-dark whitespace-nowrap"
              >
                1분 투자 편향 진단
              </Link>
              <button
                type="button"
                onClick={() => resetSimulation(bars, startYear)}
                className="w-full sm:w-auto min-h-[44px] ui-btn-outline whitespace-nowrap"
              >
                다시 도전
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-black/10 space-y-2">
            <h3 className="text-sm font-bold text-gray-900">
              행동재무학 매매 심리 피드백
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {behaviorInsights.map((item) => (
                <div
                  key={item.bias}
                  className="p-3 bg-[#FAF9F5] border border-black/10 space-y-1"
                >
                  <div className="text-xs font-black text-brand-dark">
                    {item.bias}
                  </div>
                  <p className="text-xs text-gray-700 leading-relaxed break-keep">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 하단 고정 글라스 플로팅 컨트롤 바 (스크롤 위치 무관 즉시 정지/매매) */}
      <div className="fixed bottom-0 inset-x-0 z-40 border-t border-white/80 bg-white/65 backdrop-blur-xl backdrop-saturate-150 shadow-[0_-6px_24px_rgba(0,0,0,0.08)]">
        <div className="mx-auto max-w-6xl px-2.5 sm:px-6 py-2 grid grid-cols-4 gap-1.5 sm:gap-2.5">
          <button
            type="button"
            disabled={isLoading || bars.length === 0 || isFinished}
            onClick={() => setIsPlaying((p) => !p)}
            className={`min-h-[44px] px-2 inline-flex items-center justify-center gap-1 text-xs sm:text-sm font-black transition-colors whitespace-nowrap ${
              isLoading || bars.length === 0 || isFinished
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-brand hover:bg-brand-hover text-white cursor-pointer'
            }`}
          >
            {isPlaying ? <Pause className="h-4 w-4 shrink-0" /> : <Play className="h-4 w-4 shrink-0" />}
            <span>{isPlaying ? '정지' : isFinished ? '종료' : '시작'}</span>
          </button>

          <button
            type="button"
            disabled={isLoading || bars.length === 0 || isFinished}
            onClick={stepOneWeek}
            className={`min-h-[44px] px-2 inline-flex items-center justify-center gap-1 text-xs sm:text-sm font-bold border transition-colors whitespace-nowrap ${
              isLoading || bars.length === 0 || isFinished
                ? 'bg-gray-100 border-black/10 text-gray-400 cursor-not-allowed'
                : 'bg-white/75 border-black/15 text-gray-900 hover:border-brand cursor-pointer'
            }`}
          >
            <StepForward className="h-4 w-4 shrink-0" />
            <span>+1주</span>
          </button>

          <button
            type="button"
            disabled={isBuyDisabled}
            onClick={handleBuy}
            className={`min-h-[44px] px-2 inline-flex items-center justify-center gap-1 text-xs sm:text-sm font-black transition-colors whitespace-nowrap ${
              isBuyDisabled
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-brand/90 hover:bg-brand text-white cursor-pointer'
            }`}
          >
            <TrendingUp className="h-4 w-4 shrink-0" />
            <span>{orderRatio}% 매수</span>
          </button>

          <button
            type="button"
            disabled={isSellDisabled}
            onClick={handleSell}
            className={`min-h-[44px] px-2 inline-flex items-center justify-center gap-1 text-xs sm:text-sm font-black transition-colors whitespace-nowrap ${
              isSellDisabled
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-[#222222] hover:bg-black text-white cursor-pointer'
            }`}
          >
            <TrendingDown className="h-4 w-4 shrink-0" />
            <span>{orderRatio}% 매도</span>
          </button>
        </div>
      </div>
    </div>
  );
}

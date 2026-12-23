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
  Layers,
  Globe,
  TrendingUp,
  TrendingDown,
  Newspaper,
  ChevronDown,
  ChevronUp,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { THEME_COLORS } from '@/config/theme';
import {
  SIMULATOR_CATEGORIES,
  ALL_SIMULATOR_ETFS,
  type SimulatorCategoryGroup,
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

function formatManwon(num: number, withSign = false): string {
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : withSign && num > 0 ? '+' : '';
  if (abs >= 100_000) {
    return `${sign}${Math.round(abs / 10_000).toLocaleString('ko-KR')}만 원`;
  }
  if (abs >= 10_000) {
    const val = (abs / 10_000).toFixed(1).replace(/\.0$/, '');
    return `${sign}${val}만 원`;
  }
  return `${sign}${Math.round(abs).toLocaleString('ko-KR')}원`;
}

function formatVsText(diffPct: number): { main: string; sub: string; positive: boolean } {
  const diffKrw = (INITIAL_CAPITAL_KRW * diffPct) / 100;
  const positive = diffPct >= 0;
  const absKrwText = formatManwon(Math.abs(diffKrw));
  const absPctText = Math.abs(diffPct).toFixed(1);
  return {
    main: positive ? `${absKrwText} 더 벌었어요` : `${absKrwText} 덜 벌었어요`,
    sub: `${positive ? '+' : '-'}${absPctText}%p`,
    positive,
  };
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

type MacroKey = 'tnx' | 'spread' | 'vix' | 'dxy' | 'oil' | 'usdkrw';

const MACRO_META: {
  key: MacroKey;
  shortLabel: string;
  fullLabel: string;
  unit: string;
  desc: string;
  warnCheck: (v: number) => boolean;
  fmt: (v: number) => string;
}[] = [
  {
    key: 'tnx',
    shortLabel: '10Y금리',
    fullLabel: '미국 10년물 국채금리',
    unit: '%',
    desc: '장기 할인율 지표. 4.5% 이상이면 성장주·주식 밸류에이션 부담이 커집니다.',
    warnCheck: (v) => v >= 4.5,
    fmt: (v) => `${v.toFixed(2)}%`,
  },
  {
    key: 'spread',
    shortLabel: '금리차',
    fullLabel: '장단기 금리차 (10Y - 3M)',
    unit: '%p',
    desc: '0%p 미만(역전)이 장기화되면 경기 둔화·침체 경계 신호로 해석합니다.',
    warnCheck: (v) => v < 0,
    fmt: (v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}`,
  },
  {
    key: 'vix',
    shortLabel: 'VIX',
    fullLabel: '공포지수 (VIX)',
    unit: '',
    desc: '시장 변동성 공포 지표. 25 이상이면 급락 경계, 30 이상이면 공포 극단 구간입니다.',
    warnCheck: (v) => v >= 25,
    fmt: (v) => `${v.toFixed(1)}`,
  },
  {
    key: 'dxy',
    shortLabel: 'DXY',
    fullLabel: '달러 인덱스 (DXY)',
    unit: '',
    desc: '106 이상 강달러 국면에서는 신흥국·원자재 자산이 상대적으로 약세를 보이기 쉽습니다.',
    warnCheck: (v) => v >= 106,
    fmt: (v) => `${v.toFixed(1)}`,
  },
  {
    key: 'oil',
    shortLabel: 'WTI',
    fullLabel: 'WTI 국제유가',
    unit: '$',
    desc: '$90 이상 고유가는 인플레이션 재자극 및 연준 긴축 우려로 이어질 수 있습니다.',
    warnCheck: (v) => v >= 90,
    fmt: (v) => `$${v.toFixed(0)}`,
  },
  {
    key: 'usdkrw',
    shortLabel: '원/달러',
    fullLabel: '원/달러 환율',
    unit: '원',
    desc: '1,380원 이상 고환율은 외국인 수급 이탈 및 한국 증시(EWY) 부담 요인입니다.',
    warnCheck: (v) => v >= 1380,
    fmt: (v) => `${Math.round(v).toLocaleString()}`,
  },
];

function MacroMiniChartSvg({ values, unit }: { values: { date: string; value: number }[]; unit: string }) {
  if (values.length < 2) {
    return (
      <div className="h-36 flex items-center justify-center text-xs text-gray-500">
        추세 데이터를 모으는 중입니다...
      </div>
    );
  }
  const w = 320;
  const h = 136;
  const padX = 10;
  const padY = 14;
  const nums = values.map((v) => v.value);
  const minV = Math.min(...nums);
  const maxV = Math.max(...nums);
  const range = maxV - minV || 1;
  const pts = values.map((v, i) => {
    const x = padX + (i / (values.length - 1)) * (w - padX * 2);
    const y = padY + (1 - (v.value - minV) / range) * (h - padY * 2);
    return { x, y };
  });
  const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaD = `${lineD} L${pts[pts.length - 1].x.toFixed(1)},${h - padY} L${pts[0].x.toFixed(1)},${h - padY} Z`;
  const last = pts[pts.length - 1];
  const lastVal = nums[nums.length - 1];

  return (
    <div className="space-y-1.5">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-36 overflow-visible">
        <defs>
          <linearGradient id="macroGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EA580C" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <line x1={padX} y1={padY} x2={w - padX} y2={padY} stroke="rgba(0,0,0,0.08)" strokeDasharray="3 3" />
        <line x1={padX} y1={h - padY} x2={w - padX} y2={h - padY} stroke="rgba(0,0,0,0.08)" strokeDasharray="3 3" />
        <path d={areaD} fill="url(#macroGrad)" />
        <path d={lineD} fill="none" stroke="#EA580C" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={last.x} cy={last.y} r="4" fill="#EA580C" stroke="#FFFFFF" strokeWidth="1.5" />
      </svg>
      <div className="flex items-center justify-between text-[11px] text-gray-600 tabular-nums px-1">
        <span>최저 {minV.toFixed(minV >= 100 ? 0 : 2)}{unit}</span>
        <span className="font-black text-brand-dark">현재 {lastVal.toFixed(lastVal >= 100 ? 0 : 2)}{unit}</span>
        <span>최고 {maxV.toFixed(maxV >= 100 ? 0 : 2)}{unit}</span>
      </div>
    </div>
  );
}

interface BenchmarkMaps {
  acwi: Record<string, number>;
  kodex200: Record<string, number>;
}

function calcBenchmarkReturn(
  map: Record<string, number>,
  startDate: string | undefined,
  endDate: string | undefined
): number | null {
  if (!startDate || !endDate) return null;
  const dates = Object.keys(map).sort();
  if (dates.length === 0) return null;
  const findClose = (target: string): number | null => {
    if (map[target] !== undefined) return map[target];
    let best: string | null = null;
    for (const d of dates) {
      if (d <= target) best = d;
      else break;
    }
    return best !== null ? map[best] : null;
  };
  const s = findClose(startDate);
  const e = findClose(endDate);
  if (s === null || e === null || s <= 0) return null;
  return ((e / s) - 1) * 100;
}

export default function SimulatorClient({ initialTicker = '' }: { initialTicker?: string }) {
  const [universeMode, setUniverseMode] = useState<'core36' | 'all'>('core36');
  const [allCategories, setAllCategories] = useState<SimulatorCategoryGroup[] | null>(null);
  const [isLoadingUniverse, setIsLoadingUniverse] = useState<boolean>(false);
  const [selectedCat, setSelectedCat] = useState<string>('market');
  const [selectedTicker, setSelectedTicker] = useState<string>('SPY');
  const [startYear, setStartYear] = useState<number>(2022);
  const [benchmarks, setBenchmarks] = useState<BenchmarkMaps>({ acwi: {}, kodex200: {} });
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
  const [showGuide, setShowGuide] = useState<boolean>(false);
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);
  const [activeMacroKey, setActiveMacroKey] = useState<MacroKey | null>(null);
  const seenEventDatesRef = useRef<Set<string>>(new Set());
  const macroSectionRef = useRef<HTMLElement | null>(null);

  const setFocusHeader = useCallback((hidden: boolean) => {
    window.dispatchEvent(new CustomEvent('yourpb:simulator-focus', { detail: { hidden } }));
  }, []);

  // 언마운트 또는 시뮬레이션 종료 시 헤더 자동 복구
  useEffect(() => {
    return () => {
      setFocusHeader(false);
    };
  }, [setFocusHeader]);

  useEffect(() => {
    if (isFinished && isFocusMode) {
      setIsFocusMode(false);
      setFocusHeader(false);
    }
  }, [isFinished, isFocusMode, setFocusHeader]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      const next = !prev;
      if (next && !isFinished) {
        setIsFocusMode(true);
        setFocusHeader(true);
        window.requestAnimationFrame(() => {
          macroSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
      return next;
    });
  }, [isFinished, setFocusHeader]);

  const handleExitFocusMode = useCallback(() => {
    setIsFocusMode(false);
    setFocusHeader(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [setFocusHeader]);

  // 차트 refs
  const chartContainerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const ma5SeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const ma20SeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const markersPluginRef = useRef<ISeriesMarkersPluginApi<Time> | null>(null);

  const activeCategories =
    universeMode === 'all' && allCategories ? allCategories : SIMULATOR_CATEGORIES;
  const activeAllEtfs = useMemo(
    () => activeCategories.flatMap((c) => c.items),
    [activeCategories]
  );

  const selectedEtfInfo = useMemo(
    () =>
      activeAllEtfs.find((i) => i.ticker === selectedTicker) ??
      ALL_SIMULATOR_ETFS.find((i) => i.ticker === selectedTicker) ?? {
        ticker: selectedTicker,
        name: selectedTicker,
        category: selectedCat,
      },
    [activeAllEtfs, selectedTicker, selectedCat]
  );

  // 전체 종목(순수 1배수) 목록 지연 로드
  const ensureAllUniverse = useCallback(async () => {
    if (allCategories) return allCategories;
    setIsLoadingUniverse(true);
    try {
      const res = await fetch('/api/simulator/universe');
      const data = await res.json();
      if (res.ok && Array.isArray(data.categories) && data.categories.length > 0) {
        setAllCategories(data.categories);
        return data.categories as SimulatorCategoryGroup[];
      }
    } catch {
      toast.error('전체 ETF 목록을 불러오지 못했습니다.');
    } finally {
      setIsLoadingUniverse(false);
    }
    return null;
  }, [allCategories]);

  // URL ?ticker= 파라미터 연동 (36종 밖 종목은 자동으로 전체 종목 모드 전환)
  const appliedInitialTickerRef = useRef<boolean>(false);
  useEffect(() => {
    if (appliedInitialTickerRef.current || !initialTicker) return;
    appliedInitialTickerRef.current = true;
    const t = initialTicker.trim().toUpperCase();
    const coreMatch = ALL_SIMULATOR_ETFS.find((i) => i.ticker === t);
    if (coreMatch) {
      setUniverseMode('core36');
      setSelectedCat(coreMatch.category);
      setSelectedTicker(coreMatch.ticker);
      return;
    }
    ensureAllUniverse().then((cats) => {
      if (!cats) return;
      const flat = cats.flatMap((c) => c.items);
      const found = flat.find((i) => i.ticker === t);
      if (found) {
        setUniverseMode('all');
        setSelectedCat(found.category);
        setSelectedTicker(found.ticker);
      } else {
        toast.info(`${t}는 순수 1배수 시뮬레이션 대상이 아닙니다. (SPY 기본 선택)`);
      }
    });
  }, [initialTicker, ensureAllUniverse]);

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
      if (data.benchmarks) {
        setBenchmarks({
          acwi: data.benchmarks.acwi || {},
          kodex200: data.benchmarks.kodex200 || {},
        });
      }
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
      height: el.clientWidth < 640 ? 185 : 230,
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
      handleScroll: false,
      handleScale: false,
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
          height: w < 640 ? 185 : 230,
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
    const windowStart = Math.max(0, startIdx - 51);
    const visibleBars = bars.slice(windowStart, currentIdx + 1);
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

    chartRef.current?.timeScale().fitContent();
  }, [bars, startIdx, currentIdx, trades, isLoading]);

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

  const handleSelectUniverseMode = async (mode: 'core36' | 'all') => {
    if (mode === 'core36') {
      setUniverseMode('core36');
      const inCore = ALL_SIMULATOR_ETFS.find((i) => i.ticker === selectedTicker);
      if (!inCore) {
        setSelectedCat('market');
        setSelectedTicker('SPY');
      } else {
        setSelectedCat(inCore.category);
      }
      return;
    }
    const cats = await ensureAllUniverse();
    if (!cats) return;
    setUniverseMode('all');
    const flat = cats.flatMap((c) => c.items);
    const inAll = flat.find((i) => i.ticker === selectedTicker);
    if (inAll) {
      setSelectedCat(inAll.category);
    } else if (cats[0]?.items[0]) {
      setSelectedCat(cats[0].key);
      setSelectedTicker(cats[0].items[0].ticker);
    }
  };

  const activeCategoryItems =
    activeCategories.find((c) => c.key === selectedCat)?.items ?? [];
  const trendBadge = getTrendBadge(currentBar?.spreadPct ?? null);
  const progressPct =
    bars.length > startIdx + 1
      ? Math.round(((currentIdx - startIdx) / (bars.length - 1 - startIdx)) * 100)
      : 0;
  const acwiReturnPct = useMemo(
    () => calcBenchmarkReturn(benchmarks.acwi, bars[startIdx]?.date, currentBar?.date),
    [benchmarks.acwi, bars, startIdx, currentBar?.date]
  );
  const kodexReturnPct = useMemo(
    () => calcBenchmarkReturn(benchmarks.kodex200, bars[startIdx]?.date, currentBar?.date),
    [benchmarks.kodex200, bars, startIdx, currentBar?.date]
  );

  const latestEvent = triggeredEvents[0] ?? null;
  const pastEvents = triggeredEvents.slice(1);
  const isBuyDisabled = isLoading || !currentBar || cashKrw < 100 || isFinished;
  const isSellDisabled = isLoading || !currentBar || shares <= 0;

  const activeMacroMeta = activeMacroKey
    ? MACRO_META.find((m) => m.key === activeMacroKey) ?? null
    : null;
  const activeMacroSeries = useMemo(() => {
    if (!activeMacroKey || bars.length === 0) return [];
    const sliceStart = Math.max(0, currentIdx - 51);
    return bars
      .slice(sliceStart, currentIdx + 1)
      .map((b) => ({ date: b.date, value: b.macro[activeMacroKey] }))
      .filter((p): p is { date: string; value: number } => p.value !== null && Number.isFinite(p.value));
  }, [activeMacroKey, bars, currentIdx]);

  return (
    <div className="mx-auto max-w-6xl w-full overflow-x-hidden px-3 sm:px-6 lg:px-8 pt-22 sm:pt-24 pb-28 space-y-3">
      {/* 0. 시뮬레이터 사용법 (홈페이지와 동일한 1줄 접이식 아코디언) */}
      <section className="ui-card overflow-hidden">
        <button
          type="button"
          onClick={() => setShowGuide((v) => !v)}
          className="w-full min-h-[44px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-left bg-[#FAF9F5] hover:bg-brand-surface/50 transition-colors cursor-pointer"
        >
          <span className="text-xs sm:text-sm font-bold text-gray-900">
            시뮬레이터 사용법 안내
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-dark whitespace-nowrap shrink-0">
            <span>{showGuide ? '접기' : '펼쳐보기'}</span>
            {showGuide ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </span>
        </button>
        {showGuide && (
          <div className="px-3.5 py-3 border-t border-black/10 bg-white space-y-1.5 text-xs text-gray-700 leading-relaxed break-keep">
            <p><strong className="text-gray-900">종목 선택 (3단 콤보):</strong> 대분류(주식시장/섹터/테마/채권/대체) → 종목 → 시작 연도(2022년~)를 고른 뒤 하단 <strong>[시작]</strong>을 누르세요.</p>
            <p><strong className="text-gray-900">대표 36종 / 전체 종목:</strong> 주간 리포트 핵심 36종 또는 레버리지·인버스를 제외한 <strong>순수 1배수 전 종목(230종)</strong> 중 원하는 범위로 전환해 연습할 수 있습니다.</p>
            <p><strong className="text-gray-900">매크로 미니차트:</strong> 10Y금리·VIX·환율 등 매크로 카드를 누르면 최근 52주 추세 <strong>글라스 미니차트</strong>가 열립니다.</p>
            <p><strong className="text-gray-900">뉴스 자동정지:</strong> 체크해 두면 중요한 월별 핵심 뉴스가 나오는 주차에 <strong>자동으로 일시정지</strong>되어 내용을 읽고 판단할 수 있습니다.</p>
            <p><strong className="text-gray-900">다음주 / 분할 매매:</strong> <strong>[다음주]</strong>는 차트를 정확히 한 주씩 넘기며, <strong>25% · 50% · 100%</strong> 주문 비중은 하단 매수·매도 버튼에 즉시 연동됩니다.</p>
          </div>
        )}
      </section>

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
        <div className="w-full sm:w-auto shrink-0 space-y-1">
          <div className="grid grid-cols-2 sm:flex gap-2">
            <button
              type="button"
              onClick={() => handleSelectUniverseMode('core36')}
              className={`w-full sm:w-auto min-h-[40px] px-3 text-xs font-bold border inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                universeMode === 'core36'
                  ? 'bg-brand-surface border-brand text-brand-dark'
                  : 'bg-[#FAF9F5] border-black/10 text-gray-700 hover:border-brand/60'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>대표 36종</span>
            </button>
            <button
              type="button"
              disabled={isLoadingUniverse}
              onClick={() => handleSelectUniverseMode('all')}
              className={`w-full sm:w-auto min-h-[40px] px-3 text-xs font-bold border inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                universeMode === 'all'
                  ? 'bg-brand-surface border-brand text-brand-dark'
                  : 'bg-[#FAF9F5] border-black/10 text-gray-700 hover:border-brand/60'
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{isLoadingUniverse ? '불러오는 중...' : `전체 종목 (${allCategories ? activeAllEtfs.length : '230'})`}</span>
            </button>
          </div>
          <p className="text-[10px] text-gray-500 sm:text-right break-keep">
            대표 36종: 주간 리포트 핵심 · 전체 종목: 순수 1배수 전 종목
          </p>
        </div>
      </div>

      {/* 1. 종목 선택 콤보박스 3개 1줄 (대분류 | 중분류 | 소분류, 스크롤바 0%) */}
      <section className="ui-card p-2.5 sm:p-3 min-w-0">
        <div className="grid grid-cols-3 gap-2">
          <div className="min-w-0">
            <label htmlFor="sim-cat" className="block text-[10px] font-bold text-gray-500 mb-1">
              대분류 (자산군)
            </label>
            <select
              id="sim-cat"
              value={selectedCat}
              onChange={(e) => {
                const nextCat = e.target.value;
                setSelectedCat(nextCat);
                const firstItem = activeCategories.find((c) => c.key === nextCat)?.items[0];
                if (firstItem) {
                  setSelectedTicker(firstItem.ticker);
                }
              }}
              className="ui-input min-h-[40px] px-2 py-1.5 text-xs font-bold truncate"
            >
              {activeCategories.map((cat) => (
                <option key={cat.key} value={cat.key}>
                  {cat.label} ({cat.items.length})
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0">
            <label htmlFor="sim-ticker" className="block text-[10px] font-bold text-gray-500 mb-1">
              중분류 (ETF)
            </label>
            <select
              id="sim-ticker"
              value={selectedTicker}
              onChange={(e) => setSelectedTicker(e.target.value)}
              className="ui-input min-h-[40px] px-2 py-1.5 text-xs font-bold truncate"
            >
              {activeCategoryItems.map((item) => (
                <option key={item.ticker} value={item.ticker}>
                  {`${item.ticker} · ${item.name.split('(')[0].trim()}`}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0">
            <label htmlFor="sim-year" className="block text-[10px] font-bold text-gray-500 mb-1">
              소분류 (시작)
            </label>
            <select
              id="sim-year"
              value={startYear}
              onChange={(e) => setStartYear(Number(e.target.value))}
              className="ui-input min-h-[40px] px-2 py-1.5 text-xs font-bold tabular-nums"
            >
              {availableStartYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}년~
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* 집중 모드 상단 슬림 메뉴 복귀 탭 (헤더가 위로 숨겨졌을 때만 표시) */}
      {isFocusMode && (
        <div className="fixed top-2 right-3 z-50">
          <button
            type="button"
            onClick={handleExitFocusMode}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold text-gray-800 bg-white/75 backdrop-blur-lg backdrop-saturate-150 border border-white/90 shadow-[0_4px_16px_rgba(0,0,0,0.10)] hover:border-brand cursor-pointer transition-colors"
          >
            <ChevronDown className="h-3.5 w-3.5 text-brand" />
            <span>메뉴 · 종목변경</span>
          </button>
        </div>
      )}

      {/* 2. 당시 매크로 신호 (클릭 시 글라스 미니차트 표시) */}
      <section ref={macroSectionRef} className="ui-card px-3 py-2 min-w-0 scroll-mt-3">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <div className="min-w-0">
            <span className="block text-[11px] font-bold text-gray-700 leading-tight">
              당시 매크로 신호
            </span>
            <span className="block text-[10px] font-normal text-gray-400 leading-tight mt-0.5 break-keep">
              (터치: 추세 차트 · 주황: 경계 구간)
            </span>
          </div>
          <span className="text-[11px] font-bold text-brand-dark bg-brand-surface border border-brand/30 px-2 py-0.5 rounded-full tabular-nums whitespace-nowrap shrink-0">
            {currentBar?.date || '-'}
          </span>
        </div>
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-1.5 text-center">
          {MACRO_META.map((meta) => {
            const rawVal = currentBar?.macro[meta.key] ?? null;
            const isWarn = rawVal !== null && meta.warnCheck(rawVal);
            return (
              <button
                key={meta.key}
                type="button"
                onClick={() => setActiveMacroKey(meta.key)}
                className={`px-1.5 py-1.5 border min-w-0 flex items-center justify-between gap-1 cursor-pointer transition-colors ${
                  isWarn
                    ? 'bg-brand-surface border-brand/40 hover:border-brand'
                    : 'bg-[#FAF9F5] border-black/10 hover:border-brand/60'
                }`}
              >
                <span className="text-[10px] font-medium text-gray-500 whitespace-nowrap truncate">
                  {meta.shortLabel}
                </span>
                <span
                  className={`text-[11px] font-black tabular-nums whitespace-nowrap ${
                    isWarn ? 'text-brand-dark' : 'text-gray-900'
                  }`}
                >
                  {rawVal !== null ? meta.fmt(rawVal) : '-'}
                </span>
              </button>
            );
          })}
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
              <span className="text-[10px] text-gray-500 tabular-nums whitespace-nowrap shrink-0 mt-0.5">
                {latestEvent.barDate}
              </span>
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
                <span className="text-[10px] text-gray-400 tabular-nums whitespace-nowrap shrink-0">
                  {ev.barDate}
                </span>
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
              {`${selectedEtfInfo.ticker} · ${selectedEtfInfo.name}`}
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
                  className={`min-h-[28px] px-2 py-0.5 text-[11px] font-bold border whitespace-nowrap cursor-pointer transition-colors ${
                    speedMs === sp.ms
                      ? 'bg-brand-surface border-brand text-brand-dark'
                      : 'bg-[#FAF9F5] border-black/10 text-gray-700 hover:border-brand/60'
                  }`}
                >
                  {sp.label}
                </button>
              ))}
              <label
                title="체크 시 월별 핵심 뉴스가 나오는 주에 자동으로 일시정지됩니다."
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-700 ml-1 cursor-pointer whitespace-nowrap"
              >
                <input
                  type="checkbox"
                  checked={pauseOnNews}
                  onChange={(e) => setPauseOnNews(e.target.checked)}
                  className="accent-brand"
                />
                뉴스 시 자동정지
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

        {/* 주문 비중 선택 (모바일 1열 수직 스택으로 카드 이탈 원천 방지) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
          <span className="text-xs font-bold text-gray-600 break-keep">
            주문 비중 (하단 매수·매도 버튼 연동)
          </span>
          <div className="grid grid-cols-3 gap-1.5 w-full sm:w-52">
            {ORDER_RATIOS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setOrderRatio(r)}
                className={`min-h-[38px] text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                  orderRatio === r
                    ? 'bg-brand-surface border-brand text-brand-dark'
                    : 'bg-[#FAF9F5] border-black/10 text-gray-700 hover:border-brand/60'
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
                    {tr.date}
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

      {/* 종료 성적표: 4단계 초보자 친화 리포트 & 행동재무학 한 줄 복기 */}
      {isFinished && (() => {
        const profitKrw = totalEquityKrw - INITIAL_CAPITAL_KRW;
        const holdProfitKrw = (INITIAL_CAPITAL_KRW * buyAndHoldReturnPct) / 100;
        const mddKrw = (INITIAL_CAPITAL_KRW * maxDrawdownPct) / 100;
        const holdVs = formatVsText(alphaPct);
        const kodexVs = kodexReturnPct === null ? null : formatVsText(totalReturnPct - kodexReturnPct);
        const acwiVs = acwiReturnPct === null ? null : formatVsText(totalReturnPct - acwiReturnPct);

        return (
          <section className="ui-card border-2 border-brand p-4 sm:p-5 space-y-4 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-black/10 pb-3">
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-bold text-gray-900 break-keep">
                  시뮬레이션 최종 성적표 — {selectedEtfInfo.ticker} ({selectedEtfInfo.name})
                </h2>
                <p className="text-xs sm:text-sm text-gray-600 mt-0.5 break-keep">
                  {holdVs.positive
                    ? `중간에 사고팔지 않고 계속 들고 있었을 때보다 ${holdVs.main}!`
                    : `중간에 사고팔지 않고 계속 들고 있었을 때보다 ${holdVs.main}. 아래 복기를 확인해 보세요.`}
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* 1. 내 돈이 얼마 벌고/잃었나? */}
              <div className="p-4 bg-brand-surface border border-brand/40 space-y-1.5">
                <div className="text-xs font-bold text-brand-dark">
                  1. 내 돈이 얼마 벌고/잃었나?
                </div>
                <div className="text-sm font-medium text-gray-700 tabular-nums">
                  {formatManwon(INITIAL_CAPITAL_KRW)} → <span className="font-bold text-gray-900">{formatManwon(totalEquityKrw)}</span>
                </div>
                <div className="text-xl sm:text-2xl font-black tabular-nums text-gray-900 break-keep">
                  {formatManwon(profitKrw, true)}{' '}
                  <span className={`text-base sm:text-lg font-extrabold ${totalReturnPct >= 0 ? 'text-brand-dark' : 'text-gray-700'}`}>
                    ({totalReturnPct >= 0 ? '+' : ''}{totalReturnPct.toFixed(1)}%)
                  </span>
                </div>
                <p className="text-xs text-gray-600 tabular-nums break-keep pt-0.5">
                  중간에 제일 많이 빠졌을 때: {formatManwon(mddKrw)} ({maxDrawdownPct.toFixed(1)}%)
                </p>
              </div>

              {/* 2. 남들보다는 더 벌었나? */}
              <div className="p-4 bg-[#FAF9F5] border border-black/10 space-y-2">
                <div className="text-xs font-bold text-gray-900">
                  2. 남들보다는 더 벌었나?
                </div>
                <div className="space-y-1.5 text-sm text-gray-700 break-keep">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs text-gray-500">코스피(KODEX 200)에 투자했을 때보다</span>
                    {kodexVs ? (
                      <span className="font-bold tabular-nums text-gray-900">
                        <span className={kodexVs.positive ? 'text-brand-dark' : 'text-gray-800'}>
                          {kodexVs.main}
                        </span>{' '}
                        <span className="text-xs font-semibold text-gray-500">({kodexVs.sub})</span>
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400">비교 데이터 없음</span>
                    )}
                  </div>
                  <div className="flex flex-col gap-0.5 pt-1 border-t border-black/5">
                    <span className="text-xs text-gray-500">글로벌 지수(ACWI)에 투자했을 때보다</span>
                    {acwiVs ? (
                      <span className="font-bold tabular-nums text-gray-900">
                        <span className={acwiVs.positive ? 'text-brand-dark' : 'text-gray-800'}>
                          {acwiVs.main}
                        </span>{' '}
                        <span className="text-xs font-semibold text-gray-500">({acwiVs.sub})</span>
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400">비교 데이터 없음</span>
                    )}
                  </div>
                </div>
              </div>

              {/* 3. 중간에 사고팔지 않았을 때는 어땠을까? */}
              <div className="p-4 bg-[#FAF9F5] border border-black/10 space-y-1.5">
                <div className="text-xs font-bold text-gray-900">
                  3. 중간에 사고팔지 않았을 때는 어땠을까?
                </div>
                <p className="text-sm sm:text-base font-bold text-gray-900 break-keep leading-snug">
                  처음부터 끝까지 들고 있었을 때보다{' '}
                  <span className={holdVs.positive ? 'text-brand-dark' : 'text-gray-900'}>
                    {holdVs.main}
                  </span>{' '}
                  <span className="text-xs font-semibold text-gray-500 tabular-nums">({holdVs.sub})</span>
                </p>
                <p className="text-xs text-gray-600 tabular-nums break-keep">
                  {selectedEtfInfo.ticker} 계속 들고 있었을 때: {formatManwon(holdProfitKrw, true)} ({buyAndHoldReturnPct >= 0 ? '+' : ''}{buyAndHoldReturnPct.toFixed(1)}%)
                </p>
              </div>

              {/* 4. 언제 흔들렸나? + 행동재무학 복기 한 줄 진단 */}
              <div className="p-4 bg-[#FAF9F5] border border-black/10 space-y-2">
                <div className="text-xs font-bold text-gray-900">
                  4. 언제 흔들렸나? (행동재무학 복기)
                </div>
                <div className="space-y-1.5">
                  {behaviorInsights.map((item) => (
                    <div key={item.bias} className="space-y-0.5">
                      <div className="text-xs font-black text-brand-dark break-keep">
                        {item.bias}
                      </div>
                      <p className="text-xs text-gray-700 leading-relaxed break-keep">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      })()}

      {/* 하단 고정 글라스 플로팅 컨트롤 바 (스크롤 위치 무관 즉시 정지/매매) */}
      <div className="fixed bottom-0 inset-x-0 z-40 border-t border-white/80 bg-white/65 backdrop-blur-xl backdrop-saturate-150 shadow-[0_-6px_24px_rgba(0,0,0,0.08)]">
        <div className="mx-auto max-w-6xl px-2.5 sm:px-6 py-2 grid grid-cols-4 gap-1.5 sm:gap-2.5">
          <button
            type="button"
            disabled={isLoading || bars.length === 0 || isFinished}
            onClick={handleTogglePlay}
            className={`min-h-[44px] px-2 inline-flex items-center justify-center gap-1 text-xs sm:text-sm font-black transition-colors whitespace-nowrap ${
              isLoading || bars.length === 0 || isFinished
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-brand hover:bg-brand-hover text-white cursor-pointer'
            }`}
          >
            {isPlaying ? <Pause className="h-4 w-4 shrink-0" /> : <Play className="h-4 w-4 shrink-0" />}
            <span>{isFinished ? '종료' : isPlaying ? '정지' : currentIdx > startIdx ? '계속' : '시작'}</span>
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
            <span>다음주</span>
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

      {/* 매크로 신호 글라스 미니차트 모달 */}
      {activeMacroMeta && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeMacroMeta.fullLabel}
        >
          <div
            onClick={() => setActiveMacroKey(null)}
            className="fixed inset-0 bg-black/25 backdrop-blur-xs"
            aria-hidden="true"
          />
          <div className="relative w-full max-w-sm bg-white/70 backdrop-blur-xl backdrop-saturate-150 border border-white/80 ring-1 ring-inset ring-white/50 shadow-2xl p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-gray-900">
                  {activeMacroMeta.fullLabel}
                </h3>
                <p className="text-[11px] text-gray-600 mt-0.5 break-keep">
                  최근 {activeMacroSeries.length}주 추세 (스포일러 없이 현재 시점까지만 표시)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveMacroKey(null)}
                aria-label="미니차트 닫기"
                className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center bg-white/60 border border-white/80 text-gray-800 hover:border-brand cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="bg-white/65 border border-white/80 p-2.5">
              <MacroMiniChartSvg values={activeMacroSeries} unit={activeMacroMeta.unit} />
            </div>

            <p className="text-xs text-gray-700 leading-relaxed break-keep">
              {activeMacroMeta.desc}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

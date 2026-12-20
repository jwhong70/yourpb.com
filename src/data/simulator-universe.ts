import universeData from './universe-36.json';

export interface SimulatorEtfItem {
  ticker: string;
  name: string;
  category: string;
}

export interface SimulatorCategoryGroup {
  key: string;
  label: string;
  items: SimulatorEtfItem[];
}

/**
 * 단일 진실 공급원(SSoT): src/data/universe-36.json
 * (주간 금융시장 분석 리포트 report/report-financial.py 와 동일 파일 공유)
 */
export const SIMULATOR_CATEGORIES: SimulatorCategoryGroup[] = universeData.categories.map((cat) => ({
  key: cat.key,
  label: cat.label,
  items: cat.items.map((item) => ({
    ticker: item.ticker,
    name: item.name,
    category: cat.key,
  })),
}));

export const ALL_SIMULATOR_ETFS: SimulatorEtfItem[] = SIMULATOR_CATEGORIES.flatMap((c) => c.items);

export const VALID_SIMULATOR_TICKERS = new Set(ALL_SIMULATOR_ETFS.map((i) => i.ticker));

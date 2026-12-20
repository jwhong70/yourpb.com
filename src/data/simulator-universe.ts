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
 * 주간 금융시장 분석 리포트(report-financial.py ASSET_CATEGORY_GROUPS)와
 * 100% 동일한 36종 글로벌 자산군 ETF 유니버스 (SSoT)
 */
export const SIMULATOR_CATEGORIES: SimulatorCategoryGroup[] = [
  {
    key: 'market',
    label: '주식시장',
    items: [
      { ticker: 'SPY', name: '미국 대형주 (S&P500)', category: 'market' },
      { ticker: 'QQQ', name: '나스닥 100 기술주', category: 'market' },
      { ticker: 'IWM', name: '미국 중소형주 (러셀2000)', category: 'market' },
      { ticker: 'EZU', name: '유로존 주식', category: 'market' },
      { ticker: 'EWJ', name: '일본 주식', category: 'market' },
      { ticker: 'IEMG', name: '글로벌 신흥국 주식', category: 'market' },
      { ticker: 'EWY', name: '한국 주식 (MSCI Korea)', category: 'market' },
    ],
  },
  {
    key: 'sector',
    label: '섹터',
    items: [
      { ticker: 'XLE', name: '에너지 셀렉트 섹터', category: 'sector' },
      { ticker: 'XLB', name: '소재 셀렉트 섹터', category: 'sector' },
      { ticker: 'XLI', name: '산업재 셀렉트 섹터', category: 'sector' },
      { ticker: 'XLY', name: '임의소비재 섹터', category: 'sector' },
      { ticker: 'XLP', name: '필수소비재 섹터', category: 'sector' },
      { ticker: 'XLV', name: '헬스케어 셀렉트 섹터', category: 'sector' },
      { ticker: 'XLF', name: '금융 셀렉트 섹터', category: 'sector' },
      { ticker: 'XLK', name: '기술/IT 셀렉트 섹터', category: 'sector' },
      { ticker: 'VOX', name: '통신서비스 섹터', category: 'sector' },
      { ticker: 'XLU', name: '유틸리티 섹터', category: 'sector' },
      { ticker: 'XLRE', name: '부동산 셀렉트 섹터', category: 'sector' },
    ],
  },
  {
    key: 'theme',
    label: '테마',
    items: [
      { ticker: 'XT', name: '기하급수기술 지수', category: 'theme' },
      { ticker: 'ARKW', name: '차세대인터넷 혁신', category: 'theme' },
      { ticker: 'BOTZ', name: '로봇 및 인공지능(AI)', category: 'theme' },
      { ticker: 'DRIV', name: '자율주행 및 전기차', category: 'theme' },
      { ticker: 'ICLN', name: '글로벌 친환경에너지', category: 'theme' },
      { ticker: 'IGF', name: '글로벌 핵심 인프라', category: 'theme' },
      { ticker: 'BLOK', name: '블록체인 혁신기술', category: 'theme' },
      { ticker: 'MOO', name: '글로벌 농업/애그리', category: 'theme' },
      { ticker: 'QTUM', name: '양자컴퓨팅 및 AI', category: 'theme' },
      { ticker: 'XHB', name: '미국 주택건설 산업', category: 'theme' },
    ],
  },
  {
    key: 'bond',
    label: '채권',
    items: [
      { ticker: 'TLT', name: '미국 20년+ 장기국채', category: 'bond' },
      { ticker: 'IEF', name: '미국 7-10년 중기국채', category: 'bond' },
      { ticker: 'IEI', name: '미국 3-7년 중단기국채', category: 'bond' },
      { ticker: 'SHY', name: '미국 1-3년 단기국채', category: 'bond' },
      { ticker: 'BIL', name: '미국 1-3개월 초단기채', category: 'bond' },
    ],
  },
  {
    key: 'alt',
    label: '대체자산',
    items: [
      { ticker: 'USO', name: 'WTI 원유 선물', category: 'alt' },
      { ticker: 'GLD', name: '골드(금) 실물 선물', category: 'alt' },
      { ticker: 'UVXY', name: 'VIX 단기선물 1.5X', category: 'alt' },
    ],
  },
];

export const ALL_SIMULATOR_ETFS: SimulatorEtfItem[] = SIMULATOR_CATEGORIES.flatMap((c) => c.items);

export const VALID_SIMULATOR_TICKERS = new Set(ALL_SIMULATOR_ETFS.map((i) => i.ticker));

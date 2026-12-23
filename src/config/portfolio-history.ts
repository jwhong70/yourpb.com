export interface TradeItem {
  action: '매수' | '매도' | '신규편입' | '전량매도' | '비중확대' | '비중축소';
  ticker: string;
  name: string;
  prevPct: number;
  newPct: number;
  country: '미국 상장 ETF' | '한국 상장 ETF' | '현금' | string;
}

export interface RebalancingHistoryItem {
  id: string;
  date: string; // 예: '2026.10.09'
  title: string;
  summary: string;
  trades: TradeItem[];
  previousPortfolio: string;
  newPortfolio: string;
}

export const PB_PORTFOLIO_HISTORY: RebalancingHistoryItem[] = [
  {
    id: 'rebalance-20261223',
    date: '2026.12.23',
    title: '변동성 확대 대비 UVXY 비중 추가 확대 및 신규 성장 모멘텀 대응 리밸런싱',
    summary: '변동성 확대에 대비한 UVXY 비중 추가 확대 후 한국 및 반도체, AI 전력 인프라 신규 편입으로 주도 성장 모멘텀을 강화하기 위해 보유 현금 10%를 추가 투입하여 대체자산(UVXY) 비중을 기존 40%에서 50%로 확대했습니다.',
    trades: [
      {
        action: '비중확대',
        ticker: 'UVXY',
        name: 'ProShares Ultra VIX Short-Term Futures ETF',
        prevPct: 40,
        newPct: 50,
        country: '미국 상장 ETF',
      },
      {
        action: '비중축소',
        ticker: '',
        name: '현금 자산 (KRW/USD)',
        prevPct: 60,
        newPct: 50,
        country: '현금',
      },
    ],
    previousPortfolio: '[ 대체(UVXY):40, 현금:60 ]',
    newPortfolio: '[ 대체(UVXY):50, 현금:50 ]',
  },
  {
    id: 'rebalance-20261216',
    date: '2026.12.16',
    title: 'XLE 전량 차익실현 및 신규 주도주 편입 대비 현금 60% 확보 리밸런싱',
    summary: '추가 하락 시 한국 및 반도체, AI 전력 인프라 신규 편입을 위한 최대한의 현금 확보를 위해 에너지 섹터(XLE) 30%를 전량 매도하고 현금성 자산 비중을 기존 30%에서 60%로 대폭 확대했습니다.',
    trades: [
      {
        action: '전량매도',
        ticker: 'XLE',
        name: 'Energy Select Sector SPDR Fund',
        prevPct: 30,
        newPct: 0,
        country: '미국 상장 ETF',
      },
      {
        action: '비중확대',
        ticker: '',
        name: '현금 자산 (KRW/USD)',
        prevPct: 30,
        newPct: 60,
        country: '현금',
      },
    ],
    previousPortfolio: '[ 섹터(XLE):30, 대체(UVXY):40, 현금:30 ]',
    newPortfolio: '[ 대체(UVXY):40, 현금:60 ]',
  },
  {
    id: 'rebalance-20261203',
    date: '2026.12.03',
    title: '변동성 확대에 대비한 UVXY 비중 추가 확대 리밸런싱',
    summary: '변동성 확대에 대비하여 보유 현금 10%를 추가 투입해 대체자산(UVXY) 비중을 기존 30%에서 40%로 확대하고, 시장 급락 및 리스크 국면에 대응하는 포트폴리오 하방 방어력을 한층 강화했습니다.',
    trades: [
      {
        action: '비중확대',
        ticker: 'UVXY',
        name: 'ProShares Ultra VIX Short-Term Futures ETF',
        prevPct: 30,
        newPct: 40,
        country: '미국 상장 ETF',
      },
      {
        action: '비중축소',
        ticker: '',
        name: '현금 자산 (KRW/USD)',
        prevPct: 40,
        newPct: 30,
        country: '현금',
      },
    ],
    previousPortfolio: '[ 섹터(XLE):30, 대체(UVXY):30, 현금:40 ]',
    newPortfolio: '[ 섹터(XLE):30, 대체(UVXY):40, 현금:30 ]',
  },
  {
    id: 'rebalance-20261201',
    date: '2026.12.01',
    title: '변동성 확대에 대비한 UVXY 추가 편입 리밸런싱',
    summary: '시장 변동성 확대 국면에 선제적으로 대응하기 위해 보유 현금 10%를 활용해 대체자산(UVXY) 비중을 기존 20%에서 30%로 확대하고, 포트폴리오의 하방 방어력과 위기 대응 탄력성을 한층 강화했습니다.',
    trades: [
      {
        action: '비중확대',
        ticker: 'UVXY',
        name: 'ProShares Ultra VIX Short-Term Futures ETF',
        prevPct: 20,
        newPct: 30,
        country: '미국 상장 ETF',
      },
      {
        action: '비중축소',
        ticker: '',
        name: '현금 자산 (KRW/USD)',
        prevPct: 50,
        newPct: 40,
        country: '현금',
      },
    ],
    previousPortfolio: '[ 섹터(XLE):30, 대체(UVXY):20, 현금:50 ]',
    newPortfolio: '[ 섹터(XLE):30, 대체(UVXY):30, 현금:40 ]',
  },
  {
    id: 'rebalance-20261118',
    date: '2026.11.18',
    title: '에너지 차익실현 및 주도 성장 테마 편입 대비 현금 확충 리밸런싱',
    summary: '에너지 차익실현을 통한 현금 추가 확보로 향후 한국 및 반도체, AI 전력 인프라, 수소에너지 신규 편입을 통한 주도 성장 모멘텀 강화를 위한 자금을 준비했습니다.',
    trades: [
      {
        action: '비중축소',
        ticker: 'XLE',
        name: 'Energy Select Sector SPDR Fund',
        prevPct: 50,
        newPct: 30,
        country: '미국 상장 ETF',
      },
      {
        action: '비중확대',
        ticker: '',
        name: '현금 자산 (KRW/USD)',
        prevPct: 30,
        newPct: 50,
        country: '현금',
      },
    ],
    previousPortfolio: '[ 섹터(XLE):50, 대체(UVXY):20, 현금:30 ]',
    newPortfolio: '[ 섹터(XLE):30, 대체(UVXY):20, 현금:50 ]',
  },
  {
    id: 'rebalance-20261015',
    date: '2026.10.15',
    title: '중동발 지정학적 리스크 대응 포트폴리오 리밸런싱',
    summary: '중동발 지정학적 긴장 고조 및 글로벌 시장 변동성 확대에 선제적으로 대응하기 위해 시장 대표주(MAGS) 20%를 전량 매도하고 현금성 자산 비중을 30%로 대폭 확대하여 포트폴리오의 하방 안정성과 기동성을 강화했습니다.',
    trades: [
      {
        action: '전량매도',
        ticker: 'MAGS',
        name: 'Roundhill Magnificent Seven ETF',
        prevPct: 20,
        newPct: 0,
        country: '미국 상장 ETF',
      },
      {
        action: '비중확대',
        ticker: '',
        name: '현금 자산 (KRW/USD)',
        prevPct: 10,
        newPct: 30,
        country: '현금',
      },
    ],
    previousPortfolio: '[ 시장(MAGS):20, 섹터(XLE):50, 대체(UVXY):20, 현금:10 ]',
    newPortfolio: '[ 섹터(XLE):50, 대체(UVXY):20, 현금:30 ]',
  },
];


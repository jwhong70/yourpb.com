export interface MacroNewsEvent {
  /** YYYY-MM-DD (해당 날짜 이후 가장 가까운 주봉에 자동 매칭) */
  date: string;
  tag: string;
  title: string;
  summary: string;
  impact: 'bull' | 'bear' | 'neutral';
}

/**
 * 2021~2026 글로벌 금융시장 핵심 매크로/지정학 뉴스 타임라인 (자체 큐레이션)
 * - 저작권·API 비용 0원, 실제 시장을 움직인 결정적 국면만 엄선
 * - 향후 /weekly-update 의 주간 Top News 5를 계속 추가할 수 있는 구조
 */
export const SIMULATOR_EVENTS: MacroNewsEvent[] = [
  { date: '2021-01-24', tag: '수급', title: '게임스톱 숏스퀴즈 사태', summary: '개인 투자자 집단 매수로 공매도 헤지펀드 대규모 손실 및 시장 변동성 급등.', impact: 'bear' },
  { date: '2021-02-28', tag: '금리', title: '미 10년물 금리 1.5% 돌파', summary: '경기 회복 기대 속 장기금리 급등으로 고밸류 성장주·나스닥 단기 조정.', impact: 'bear' },
  { date: '2021-03-28', tag: '정책', title: '미국 1.9조 달러 부양책 통과', summary: '대규모 재정 부양과 백신 접종 가속으로 가치주·소비재 랠리 전개.', impact: 'bull' },
  { date: '2021-06-13', tag: '연준', title: '연준 점도표 매파 선회', summary: '2023년 조기 금리인상 가능성이 처음 시사되며 달러 강세 전환.', impact: 'neutral' },
  { date: '2021-09-19', tag: '중국', title: '중국 헝다그룹 디폴트 우려', summary: '중국 부동산 개발사 채무불이행 위기로 글로벌 위험자산 회피 심리 확산.', impact: 'bear' },
  { date: '2021-11-07', tag: '연준', title: '연준 테이퍼링(자산매입 축소) 개시', summary: '팬데믹 양적완화 축소가 공식 시작되며 유동성 피크아웃 우려 대두.', impact: 'neutral' },
  { date: '2021-11-28', tag: '변동성', title: '오미크론 변이 출현', summary: '새 코로나 변이 확산 우려로 VIX 급등 및 글로벌 증시 단기 급락.', impact: 'bear' },
  { date: '2022-01-16', tag: '연준', title: '긴축 공포 본격화, 기술주 급락', summary: '연준의 조기 양적긴축(QT) 예고에 고PER 성장주·ARKW 계열 투매.', impact: 'bear' },
  { date: '2022-02-27', tag: '지정학', title: '러시아-우크라이나 전쟁 발발', summary: '원유·곡물 가격 폭등으로 글로벌 인플레이션 충격 확대, 에너지 섹터 강세.', impact: 'bear' },
  { date: '2022-03-20', tag: '연준', title: '연준 3년 만의 기준금리 인상 개시', summary: '25bp 인상으로 본격적인 긴축 사이클 진입, 채권 가격 하락 시작.', impact: 'bear' },
  { date: '2022-05-08', tag: '연준', title: '자이언트 스텝 예고 & CPI 8%대', summary: '물가 고착화 우려와 루나/테라 코인 붕괴가 겹치며 투자 심리 위축.', impact: 'bear' },
  { date: '2022-06-12', tag: '물가', title: '미국 CPI 8.6% 쇼크, 75bp 인상', summary: '1994년 이후 첫 75bp 금리인상으로 S&P500 공식 약세장(-20%) 진입.', impact: 'bear' },
  { date: '2022-08-28', tag: '연준', title: '파월 잭슨홀 매파 발언', summary: '"고통이 따르더라도 물가를 잡겠다" 발언에 반등장이 다시 급락 전환.', impact: 'bear' },
  { date: '2022-09-25', tag: '환율', title: '영국 길트 위기 & 초강세 킹달러', summary: '달러 인덱스 114 돌파 및 원/달러 1,440원대 진입, 글로벌 증시 저점 압박.', impact: 'bear' },
  { date: '2022-11-13', tag: '물가', title: '미 CPI 둔화 서프라이즈', summary: '물가 정점 통과 기대감으로 증시·국채 동반 급반등 시작.', impact: 'bull' },
  { date: '2022-12-04', tag: '기술', title: 'ChatGPT 열풍, 생성형 AI 개막', summary: '대중적 AI 서비스 확산으로 빅테크·반도체 중장기 기대감 점화.', impact: 'bull' },
  { date: '2023-03-12', tag: '금융', title: '실리콘밸리은행(SVB) 파산 사태', summary: '고금리에 따른 채권 평가손실로 지역은행 연쇄 위기, 금·단기채 강세.', impact: 'bear' },
  { date: '2023-05-28', tag: '실적', title: '엔비디아 AI 가이던스 쇼크', summary: '데이터센터 AI칩 매출 폭증 전망에 나스닥·반도체·로봇 테마 급등.', impact: 'bull' },
  { date: '2023-07-30', tag: '연준', title: '연준 마지막 금리인상(5.25~5.50%)', summary: '2022~2023 긴축 사이클 정점 도달, 미 국채 10년물 5% 위협 구간 진입.', impact: 'neutral' },
  { date: '2023-10-15', tag: '지정학', title: '중동 분쟁 & 10년물 금리 5% 육박', summary: '고금리 장기화(Higher for Longer) 공포로 증시 가을 조정.', impact: 'bear' },
  { date: '2023-11-05', tag: '금리', title: '재무부 국채 발행 축소 & 금리 급락', summary: '장기금리 고점 통과 확인으로 주식·채권 전 자산군 연말 랠리.', impact: 'bull' },
  { date: '2024-01-21', tag: '시장', title: 'S&P500 2년 만의 사상 최고치 돌파', summary: 'AI 대형주 주도 속 미국 증시 강세장 본격 확인.', impact: 'bull' },
  { date: '2024-03-17', tag: '통화', title: '일본은행 17년 만의 마이너스 금리 종료', summary: '글로벌 마지막 초저금리 국가의 정책 전환 신호.', impact: 'neutral' },
  { date: '2024-04-14', tag: '지정학', title: '중동 군사 긴장 & 금 가격 신고가', summary: '안전자산 선호와 인플레이션 헤지 수요로 골드(GLD) 랠리 가속.', impact: 'neutral' },
  { date: '2024-08-04', tag: '변동성', title: '엔 캐리 트레이드 청산 쇼크', summary: '미 고용 둔화 + 일본 금리인상 겹치며 VIX 65 폭등, 글로벌 증시 급락.', impact: 'bear' },
  { date: '2024-09-22', tag: '연준', title: '연준 50bp 빅컷 금리인하 개시', summary: '통화정책 피벗 공식화, 주식·금·주택건설 테마 동반 강세.', impact: 'bull' },
  { date: '2024-11-10', tag: '정치', title: '미 대선 결과 확정 (트럼프 트레이드)', summary: '감세·규제 완화 기대 속 달러 강세, 금융·중소형주 급등 및 장기채 약세.', impact: 'bull' },
  { date: '2024-12-22', tag: '연준', title: '매파적 금리인하 (인하 속도 조절)', summary: '2025년 인하 횟수 축소 전망에 연말 증시·성장주 단기 조정.', impact: 'bear' },
  { date: '2025-02-02', tag: '기술', title: '저비용 AI 모델 충격 & 관세 변수', summary: 'AI 인프라 투자 효율성 재평가 및 글로벌 무역 갈등 우려 부각.', impact: 'bear' },
  { date: '2025-04-06', tag: '무역', title: '미국 상호관세 발표 쇼크', summary: '글로벌 공급망·물가 재자극 우려로 VIX 급등 및 전 세계 증시 급락.', impact: 'bear' },
  { date: '2025-05-11', tag: '무역', title: '관세 유예 및 협상 재개 기대', summary: '최악의 무역전쟁 우려 완화로 기술주·글로벌 증시 강한 V자 반등.', impact: 'bull' },
  { date: '2025-09-21', tag: '금리', title: '글로벌 금리인하 흐름 & 금 사상 최고가', summary: '경기 둔화 방어와 재정 적자 우려 속 안전자산·금 선호 지속.', impact: 'neutral' },
  { date: '2026-03-08', tag: '변동성', title: '봄철 매크로 재조정 및 유동성 경계', summary: '고평가 성장주 차익실현 및 방어 섹터·채권으로 순환매 발생.', impact: 'bear' },
  { date: '2026-06-14', tag: '기술', title: 'AI 상용화 실적 확인 & 반등 랠리', summary: '대형주 실적 호조와 함께 글로벌 위험자산 투자 심리 회복.', impact: 'bull' },
  { date: '2026-09-13', tag: '물가', title: '인플레이션 재반등 우려 대두', summary: '견조한 소비·에너지 반등으로 금리 추가 긴축 경계감 확대.', impact: 'bear' },
  { date: '2026-12-20', tag: '연준', title: '연준 금리인상(4.00~4.25%) & AI 투자 우려', summary: '2027년 추가 긴축 예고와 데이터센터 펀딩 지연 우려, 중동 긴장으로 유가 반등.', impact: 'bear' },
];

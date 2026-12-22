export interface LearningEpisode {
  id: number;
  slug: string;
  episodeNumber: number;
  chapter: string;
  chapterNumber: number;
  title: string;
  subtitle: string;
  cardCount: number;
  hasVideo: boolean;
  videoUrl?: string;
  dialogueSummary: {
    manager: string; // 처제 한과장
    director: string; // 아내 한실장
    hong: string; // 당신의 피비 홍선생
  };
  prescription: string; // 홍선생의 원포인트 처방
  keyPoints: string[];
  pdfAvailable: boolean;
}

export interface LearningChapter {
  id: number;
  title: string;
  description: string;
  range: string;
  episodes: LearningEpisode[];
}

export const LEARNING_EPISODES: LearningEpisode[] = [
  {
    "id": 1,
    "slug": "ep-01-topdown",
    "episodeNumber": 1,
    "chapterNumber": 1,
    "chapter": "제1편: 실전 매매 전에 알아야 할 것들",
    "title": "실전 매매 전 필수 TOP-DOWN 전략",
    "subtitle": "아무 주식이나 사지 마세요! 거시 경제 숲부터 보는 깔때기 분석법",
    "cardCount": 10,
    "hasVideo": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_01/video.mp4",
    "dialogueSummary": {
      "manager": "형부! 나 아파트 잔금 대출 치르고 입주했잖아. 매달 대출 갚고 나면 남는 돈도 없는데, 남들 주식으로 돈 번 거 보면 막 급등주라도 사야 하나 조급해요!",
      "director": "소영아, 주식 시장이 그렇게 만만하지 않아. 남들 말 듣고 조급해하다 물리면 큰일 난다. 형부한테 기본부터 제대로 배워야 해.",
      "hong": "처제, 아파트 빚 갚는 것도 대단한 거야! 목돈 없다고 조급할 것 없어. 오늘 선행학습 제1강, 종목 맞히기가 아니라 숲을 먼저 보는 탑다운 전략을 알려줄게."
    },
    "prescription": "거시경제(숲) ➔ 유망 산업(가지) ➔ 대표 ETF(나무) 3단계 깔때기로 리스크를 90% 제거해 봐!",
    "keyPoints": [
      "개별주 픽보다 경제 사이클과 연준 금리 흐름 파악이 먼저입니다.",
      "유망 산업의 1등 대표 ETF를 통해 분산 투자의 안정성을 확보합니다.",
      "조급한 뇌동매매를 차단하고 든든한 자산의 뼈대를 만듭니다."
    ],
    "pdfAvailable": true
  },
  {
    "id": 2,
    "slug": "ep-02-three-questions",
    "episodeNumber": 2,
    "chapterNumber": 1,
    "chapter": "제1편: 실전 매매 전에 알아야 할 것들",
    "title": "주식시장에서 살아남는 단 3가지 질문",
    "subtitle": "매수 버튼을 누르기 전, 스스로에게 반드시 던져야 하는 질문들",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "주식을 살 때 도대체 뭘 보고 사야 할지 감이 안 와요. 그냥 뉴스에 호재 뜨면 사면 안 되나요?",
      "director": "뉴스 보고 들어가면 항상 상투더라! 언니도 예전에 남편 말 안 듣고 샀다가 마음고생 많이 했어.",
      "hong": "딱 3가지만 스스로 물어봐! '이 기업의 돈 버는 구조를 이해하는가?', '3년 뒤에도 살아남을 기업인가?', '최악의 폭락에도 버틸 자금인가?'"
    },
    "prescription": "매수 이유가 단순 가격 상승 기대감이라면 투자가 아니라 도박이야. 3가지 질문을 통과한 자산만 담아야 해!",
    "keyPoints": [
      "비즈니스 모델(BM)에 대한 명확한 이해",
      "경제적 해자(Moat)와 3년 이상의 장기 생존력",
      "레버리지가 아닌 여유 자금 기반의 투자 지속성"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_02/video.mp4"
  },
  {
    "id": 3,
    "slug": "ep-03-contrarian",
    "episodeNumber": 3,
    "chapterNumber": 1,
    "chapter": "제1편: 실전 매매 전에 알아야 할 것들",
    "title": "대중과 거꾸로 가는 역발상 투자",
    "subtitle": "모두가 환호할 때 경계하고, 모두가 비관할 때 기회를 잡는 법",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "인터넷 카페랑 단톡방에서 난리 난 종목은 지금이라도 안 타면 바보가 되는 기분이에요.",
      "director": "모두가 파티를 즐길 때가 가장 위험하다는 남편 말이 매번 맞더라고.",
      "hong": "피비센터 VIP 고객들의 수익 비결은 대중의 탐욕과 공포를 반대로 읽는 데 있어. 남들이 흥분할 땐 비중을 줄이고 조용히 현금을 모아야 해!"
    },
    "prescription": "시장의 소음에서 한 걸음 물러나 과열과 냉각의 온도를 객관적 지표로 측정해 봐!",
    "keyPoints": [
      "군중 심리에 휩쓸리지 않는 자기주도 원칙 수립",
      "공포 지수(VIX)와 RSI 과매도 구간의 분할 매수 전략",
      "탐욕 구간에서의 전략적 현금 비중 확보"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_03/video.mp4"
  },
  {
    "id": 4,
    "slug": "ep-04-compound-interest",
    "episodeNumber": 4,
    "chapterNumber": 1,
    "chapter": "제1편: 실전 매매 전에 알아야 할 것들",
    "title": "복리의 힘과 장기 투자",
    "subtitle": "사회초년생 필독! 내 퇴직금이 4,400만 원이나 차이 난다고?",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "매달 30만 원씩 소액으로 모아서 언제 부자가 돼요? 너무 티끌 모아 태산 같아요.",
      "director": "소영아, 10년 20년 지나면 그 티끌이 눈덩이가 돼. 언니도 일찍 시작할 걸 후회된다니까.",
      "hong": "아인슈타인이 세계 8대 불가사의라고 부른 게 바로 복리야. 연 7% 수익률로 20년만 굴려도 원금의 4배가 되거든!"
    },
    "prescription": "시작 시점이 5년 빠르면 나중에 1억 원의 차이를 만들어. 복리는 시간의 함수야!",
    "keyPoints": [
      "작은 적립식 투자라도 일찍 시작하는 것의 파괴력",
      "배당금을 재투자하여 복리 엔진을 가속하는 방법",
      "원금보다 중요한 시간의 레버리지 활용법"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_04/video.mp4"
  },
  {
    "id": 5,
    "slug": "ep-05-early-withdrawal",
    "episodeNumber": 5,
    "chapterNumber": 1,
    "chapter": "제1편: 실전 매매 전에 알아야 할 것들",
    "title": "중도 인출의 무서운 함정",
    "subtitle": "4,000만 원 뺐을 뿐인데 내 노후 자금 6,700만 원이 사라졌다?",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "급전이 필요해서 연금이나 청약 통장 깨려고 고민한 적 많은데, 괜찮겠죠?",
      "director": "절대 안 돼! 한번 깨고 나면 다시 모으는 건 백배는 더 힘들어.",
      "hong": "복리의 가장 큰 적은 중간에 계좌를 해지하는 거야. 세금 불이익뿐 아니라 미래의 기회수익까지 통째로 날아가거든."
    },
    "prescription": "중도 해지를 막으려면 비상금 통장과 장기 투자 계좌를 철저히 물리적으로 분리해야 해!",
    "keyPoints": [
      "기타소득세 16.5% 세금 추징의 무서움",
      "복리 곡선이 꺾일 때 발생하는 미래 자산 손실 규모",
      "비상금 3~6개월 치 별도 분리 원칙"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_05/video.mp4"
  },
  {
    "id": 6,
    "slug": "ep-06-tax-efficiency",
    "episodeNumber": 6,
    "chapterNumber": 1,
    "chapter": "제1편: 실전 매매 전에 알아야 할 것들",
    "title": "세금 효율을 최대한 높이는 방법",
    "subtitle": "수익률만큼 중요한 세테크, 모르면 1,500만 원 손해 봅니다!",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "주식에서 수익률 10% 내는 것만 신경 썼지, 세금은 신경도 못 썼어요.",
      "director": "세금으로 몇백만 원 뜯기면 수익률 아무리 좋아도 허탈해지더라고.",
      "hong": "투자 수익률 2% 올리는 것보다 절세 계좌를 활용해서 세금 15.4%를 아끼는 게 훨씬 쉽고 확실해!"
    },
    "prescription": "ISA, IRP, 연금저축펀드 3대 절세 바구니를 먼저 채우고 일반 계좌로 넘어가야 해!",
    "keyPoints": [
      "국내 배당소득세(15.4%) 및 금융소득종합과세 방어",
      "ISA 계좌의 비과세 혜택과 손익 통산 원리",
      "연금계좌 과세이연 효과로 복리 극대화하기"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_06/video.mp4"
  },
  {
    "id": 7,
    "slug": "ep-07-proper-risk",
    "episodeNumber": 7,
    "chapterNumber": 1,
    "chapter": "제1편: 실전 매매 전에 알아야 할 것들",
    "title": "적정한 리스크를 감수해야 하는 이유",
    "subtitle": "원금만 지키려다 내 자산만 제자리걸음? 1억 4천만 원 더 버는 법!",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "손실 보는 게 너무 무서워서 예금만 들고 싶은데, 그러면 안 되나요?",
      "director": "예금 이자보다 물가 오르는 게 더 빠르잖아. 마트 갈 때마다 느끼는 게 돈 가치가 떨어지는 거야.",
      "hong": "안전함 뒤에 숨은 가장 큰 위험이 바로 인플레이션이야. 실질 구매력을 지키려면 우량 자산의 변동성을 감내해야 해."
    },
    "prescription": "원금 보장이란 착각에서 벗어나 물가상승률을 초과하는 실질 자산에 적정 리스크를 배분해 봐!",
    "keyPoints": [
      "명목 수익률과 실질 수익률(수익률 - 물가상승률)의 차이",
      "예적금 장기 보유 시 발생하는 화폐 가치 하락 실태",
      "글로벌 인덱스 ETF를 통한 물가 방어선 구축"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_07/video.mp4"
  },
  {
    "id": 8,
    "slug": "ep-08-diversification",
    "episodeNumber": 8,
    "chapterNumber": 1,
    "chapter": "제1편: 실전 매매 전에 알아야 할 것들",
    "title": "분산 투자로 손실을 방어하는 법",
    "subtitle": "'몰빵' 투자하다가 노후자금 1억 원이 사라진다면?",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "한 종목에 확신이 있으면 집중 투자해야 돈을 크게 벌지 않나요?",
      "director": "그 확신이 빗나가면 인생이 흔들려. 계란을 한 바구니에 담지 말라는 말이 괜히 있는 게 아니야.",
      "hong": "월스트리트에서 유일한 공짜 점심이 바로 분산 투자야. 서로 반대로 움직이는 자산을 섞으면 수익률은 유지하면서 변동성은 절반으로 줄어들거든!"
    },
    "prescription": "상관관계가 낮은 자산군(주식, 채권, 금, 현금)을 결합해 영구적인 하방 안전망을 구축해 봐!",
    "keyPoints": [
      "단일 종목 몰빵이 초래하는 치명적 꼬리 위험(Tail Risk)",
      "자산 배분을 통한 최대 낙폭(MDD)의 획기적 축소",
      "밤에 편안히 잠들 수 있는 포트폴리오의 심리적 안정감"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_08/video.mp4"
  },
  {
    "id": 9,
    "slug": "ep-09-core-satellite",
    "episodeNumber": 9,
    "chapterNumber": 1,
    "chapter": "제1편: 실전 매매 전에 알아야 할 것들",
    "title": "포트폴리오 구성 전략: 안전·핵심·위성 전략",
    "subtitle": "피비센터 VIP들이 실제로 사용하는 3단 자산 배분 프레임워크",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "안정적인 ETF만 모으자니 심심하고, 개별주만 하자니 불안한데 어떻게 조절해요?",
      "director": "나도 안정적인 게 좋지만 가끔 유망한 테마주도 조금은 해보고 싶더라.",
      "hong": "그래서 우리 피비에서는 안전(20%) + 핵심 코어(60%) + 위성 세틀라이트(20%) 전략을 권하는 거야. 시장을 이기면서도 지루하지 않은 완벽한 구조지!"
    },
    "prescription": "코어는 S&P500·나스닥 ETF로 묵직하게 깔고, 위성 10~20%로 성장 테마주나 알파를 추구해 봐!",
    "keyPoints": [
      "안전 자산(단기채/현금) 20%로 유동성 확보",
      "핵심 자산(대표 지수 ETF) 60%로 시장 평균 수익 견인",
      "위성 자산(개별 유량주/섹터 ETF) 20%로 초과 수익 도전"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_09/video.mp4"
  },
  {
    "id": 10,
    "slug": "ep-10-safe-assets",
    "episodeNumber": 10,
    "chapterNumber": 1,
    "chapter": "제1편: 실전 매매 전에 알아야 할 것들",
    "title": "포트폴리오 구성 전략: 안전자산 구성",
    "subtitle": "위기 때 진가를 발휘하는 나만의 금융 방패 만들기",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "안전자산은 그냥 은행 예금이랑 달러 통장만 있으면 되는 건가요?",
      "director": "달러가 오를 때 주식이 떨어지고 서로 상쇄되는 걸 보니까 신기하더라고.",
      "hong": "미국 국채, 달러, 금은 위기 때 주식 폭락을 방어해 주는 핵심 3총사야. 이들이 버텨줘야 저가 매수의 기회도 잡을 수 있거든!"
    },
    "prescription": "포트폴리오 내 안전자산 비율을 최소 15~20% 유지해서 하락장을 기회로 바꾸는 힘을 비축해 두자!",
    "keyPoints": [
      "미국 단기/중장기 국채 ETF의 완충 역할",
      "기축통화 달러(USD) 자산의 위기 방어력",
      "인플레이션과 지정학적 위기 헤지 수단으로서의 금(Gold)"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_10/video.mp4"
  },
  {
    "id": 11,
    "slug": "ep-11-spy-vs-qqq",
    "episodeNumber": 11,
    "chapterNumber": 2,
    "chapter": "제2편: 글로벌 ETF와 자산배분 실전 투시",
    "title": "S&P500 vs 나스닥100, 나에게 맞는 핵심 ETF 고르기",
    "subtitle": "안정성의 SPY vs 테크 성장의 QQQ, 어떤 비율로 섞어야 할까?",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "다들 SPY랑 QQQ 사라고 하는데, 두 개가 어떻게 다르고 저 같은 사람은 뭘 사야 하나요?",
      "director": "기술주가 많이 오르긴 하는데 떨어질 때도 무섭게 떨어지잖아. 균형이 중요하지.",
      "hong": "S&P500은 미국 경제 그 자체고, 나스닥100은 빅테크 혁신 엔진이야. 3040 직장인이라면 7:3이나 6:4 배분이 가장 이상적이지."
    },
    "prescription": "내 투자 성향과 은퇴 시점에 맞춰 S&P500과 나스닥의 비중 밸런스를 조율해 봐!",
    "keyPoints": [
      "미국 500대 기업 분산과 테크 혁신의 차이",
      "변동성 감내도에 따른 비율 가이드",
      "적립식 자동 매수 전략"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_11/video.mp4"
  },
  {
    "id": 12,
    "slug": "ep-12-dividend-etf",
    "episodeNumber": 12,
    "chapterNumber": 2,
    "chapter": "제2편: 글로벌 ETF와 자산배분 실전 투시",
    "title": "배당 성장 vs 고배당 ETF의 실체와 선택 기준",
    "subtitle": "SCHD와 JEPI, 당장 들어오는 배당금의 유혹에 빠지지 마세요",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "월배당 10% 준다는 ETF가 있던데, 그거 사서 매달 이자 받으면 은퇴 끝 아닌가요?",
      "director": "원금이 깎여서 배당 주는 건지 꼼꼼히 봐야 한다고 홍선생이 매번 강조했어.",
      "hong": "원금을 갉아먹는 고배당의 착시를 조심해야 해. 3040에게는 당장의 배당보다 배당이 매년 늘어나는 배당성장 ETF가 정답이야!"
    },
    "prescription": "은퇴 전에는 배당성장주로 자산을 키우고, 은퇴 후에 고배당 캐시플로우로 전환하는 게 정석이야!",
    "keyPoints": [
      "원금 잠식 고배당의 원리",
      "SCHD의 10년 연속 배당 증액 기준",
      "연령대별 배당 ETF 선택 로드맵"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_12/video.mp4"
  },
  {
    "id": 13,
    "slug": "ep-13-bond-etf",
    "episodeNumber": 13,
    "chapterNumber": 2,
    "chapter": "제2편: 글로벌 ETF와 자산배분 실전 투시",
    "title": "채권 ETF로 하락장 방패 구축하기",
    "subtitle": "금리 인하기에 채권 ETF가 강력한 무기가 되는 원리",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "채권은 수익률이 낮아서 재미없어 보여요. 왜 포트폴리오에 넣어야 하죠?",
      "director": "2008년이나 2020년 폭락 때 채권이 없었으면 다들 패닉에 빠졌을 거야.",
      "hong": "채권은 단순히 이자를 받는 수단이 아니야. 금리가 떨어질 때 가격이 올라서 주식 폭락을 방어하고 리밸런싱 실탄이 되어주거든."
    },
    "prescription": "미국 단기채(SGOV/SHV)와 중장기채(TLT/IEF)를 시장 상황에 맞게 조합해 봐!",
    "keyPoints": [
      "금리와 채권 가격의 역의 상관관계",
      "듀레이션에 따른 채권 변동성 이해",
      "포트폴리오 완충재 역할"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_13/video.mp4"
  },
  {
    "id": 14,
    "slug": "ep-14-gold-commodities",
    "episodeNumber": 14,
    "chapterNumber": 2,
    "chapter": "제2편: 글로벌 ETF와 자산배분 실전 투시",
    "title": "원자재·금(Gold) ETF를 담는 골든 타이밍",
    "subtitle": "화폐 가치가 떨어질 때 내 자산의 구매력을 지키는 금의 마법",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "금값 최고치라고 뉴스에 매일 나오는데, 지금 금 ETF 사도 되나요?",
      "director": "골드바를 사긴 보관도 부담스러운데 ETF로도 살 수 있어?",
      "hong": "금은 배당이 없지만 화폐 가치가 무너질 때 최후의 보루가 돼. 포트폴리오의 5~10% 비중으로 상시 보유하는 헤지 자산으로 접근해 봐."
    },
    "prescription": "시세 차익을 노린 단기 트레이딩이 아니라, 전체 자산의 5~10% 헤지 보험으로 금을 편입해 봐!",
    "keyPoints": [
      "실물 금 보관 부담 없는 금 ETF(GLD/IAU)",
      "달러 약세 및 인플레이션 방어 기능",
      "최적의 금 자산 비중"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_14/video.mp4"
  },
  {
    "id": 15,
    "slug": "ep-15-expense-ratio",
    "episodeNumber": 15,
    "chapterNumber": 2,
    "chapter": "제2편: 글로벌 ETF와 자산배분 실전 투시",
    "title": "ETF 총보수(TER)와 숨은 기타비용 뜯어보기",
    "subtitle": "보수 0.03%의 비밀! 내 수익률을 갉아먹는 보이지 않는 비용들",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "ETF는 수수료가 다 0.03%처럼 거의 무료인 줄 알았어요.",
      "director": "광고에 나오는 수수료랑 실제 나가는 총비용이 다르다며?",
      "hong": "운용보수 외에도 매매 중개수수료랑 기타비용이 숨어 있어. 금융투자협회 공시를 통해 진짜 총비용을 꼭 확인해야 해!"
    },
    "prescription": "단순 표기 보수가 아닌 실부담비용률과 추적오차율을 대조해서 가장 깔끔한 ETF를 골라야 해!",
    "keyPoints": [
      "표기 보수와 실부담비용율의 괴리",
      "추적오차율(Tracking Error) 점검법",
      "국내 상장 vs 미국 상장 비용 비교"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_15/video.mp4"
  },
  {
    "id": 16,
    "slug": "ep-16-etf-xray",
    "episodeNumber": 16,
    "chapterNumber": 2,
    "chapter": "제2편: 글로벌 ETF와 자산배분 실전 투시",
    "title": "ETF 속 보유종목 엑스레이 분석법",
    "subtitle": "내가 산 ETF 안에 어떤 기업이 몇 퍼센트 들어있는지 투시하기",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "ETF를 5개나 샀는데, 알고 보니 다 엔비디아랑 애플만 잔뜩 들어있더라고요!",
      "director": "맞아! 이름만 다르고 속에 든 종목이 똑같으면 분산투자가 아니잖아.",
      "hong": "그게 바로 ETF 오버랩, 중복의 함정이야. 우리 웹사이트의 ETF 엑스레이 도구로 상위 보유종목 비중을 꼭 투시해 봐야 해!"
    },
    "prescription": "ETF 이름에 속지 말고 보유비중 상위 10개 종목을 직접 확인해 진정한 분산을 달성해 봐!",
    "keyPoints": [
      "테마형 ETF의 숨겨진 빅테크 편중",
      "ETF 간 종목 중복률(Overlap) 계산",
      "당신의 피비 엑스레이 분석 활용"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_16/video.mp4"
  },
  {
    "id": 17,
    "slug": "ep-17-equal-weight",
    "episodeNumber": 17,
    "chapterNumber": 2,
    "chapter": "제2편: 글로벌 ETF와 자산배분 실전 투시",
    "title": "동일 비중(RSP) vs 시가총액 가중(SPY) 차이점",
    "subtitle": "빅테크 쏠림이 불안할 때 대안이 되는 동일 가중 ETF의 매력",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "S&P500이 500개 기업이라는데, 실제론 상위 7개 테크 기업이 30%를 차지한다면서요?",
      "director": "그 7개 기업이 흔들리면 지수 전체가 휘청거리겠네.",
      "hong": "맞아! 시가총액 가중의 한계를 극복하기 위해 500개 기업을 0.2%씩 똑같이 담는 동일비중(RSP) ETF를 전략적으로 섞을 수 있어."
    },
    "prescription": "대형주 독주 장세 뒤 중소형 우량주 순환매 장세에서는 동일 가중 ETF가 강력한 대안이 돼!",
    "keyPoints": [
      "매그니피센트 7 편중 리스크",
      "동일 가중 ETF의 자동 저가매수/고가매도 리밸런싱",
      "시장 사이클별 성과 비교"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_17/video.mp4"
  },
  {
    "id": 18,
    "slug": "ep-18-currency-hedging",
    "episodeNumber": 18,
    "chapterNumber": 2,
    "chapter": "제2편: 글로벌 ETF와 자산배분 실전 투시",
    "title": "환노출(H) vs 환헤지, 달러 자산의 전략적 활용",
    "subtitle": "환율 1,400원 시대! 국내 상장 미국 ETF, (H) 붙은 걸 사야 할까?",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "ETF 이름 뒤에 (H) 붙어 있는 건 뭐고 환헤지가 뭔지 헷갈려요.",
      "director": "환율 떨어지면 손해 볼까 봐 (H)를 사야 하나 고민되던데.",
      "hong": "한국 투자자에게 미국 주식 투자의 최대 장점은 위기 때 달러 환율 상승이 주가 하락을 방어해 주는 환노출 효과야!"
    },
    "prescription": "장기 적립식 투자자라면 환헤지 비용이 없고 위기 방어력이 있는 환노출 상품을 기본으로 가져가!",
    "keyPoints": [
      "환헤지 비용(스왑레이트)의 누적 누수",
      "위기 시 원달러 환율 급등의 쿠션 효과",
      "환헤지 ETF가 유리한 특수 상황"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_18/video.mp4"
  },
  {
    "id": 19,
    "slug": "ep-19-leverage-decay",
    "episodeNumber": 19,
    "chapterNumber": 2,
    "chapter": "제2편: 글로벌 ETF와 자산배분 실전 투시",
    "title": "레버리지·인버스 ETF의 위험과 복리 침식 효과",
    "subtitle": "2배, 3배 오른다더니 횡보장에 내 원금이 반토막 난 이유",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "나스닥 3배 레버리지(TQQQ)로 적금처럼 모아가면 대박 난다는 유튜브 영상 봤어요!",
      "director": "3배 오르면 3배 떨어질 수도 있잖아! 너무 무서워 보여.",
      "hong": "레버리지 ETF는 일일 수익률을 추종하기 때문에 주가가 오르내리며 횡보할 때 복리 침식으로 원금이 녹아내려. 장기 투자는 절대 금물이야!"
    },
    "prescription": "레버리지와 인버스는 단기 헤지·트레이딩용 수단이고, 장기 적립식 코어 자산에서는 배제해야 해!",
    "keyPoints": [
      "일일 리셋 메커니즘과 음의 복리 효과",
      "MDD -90% 폭락 시 원금 회복 불가능성",
      "기관 트레이더들의 헤지 목적 이해"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_19/video.mp4"
  },
  {
    "id": 20,
    "slug": "ep-20-family-portfolio",
    "episodeNumber": 20,
    "chapterNumber": 2,
    "chapter": "제2편: 글로벌 ETF와 자산배분 실전 투시",
    "title": "3인 패밀리 맞춤형 ETF 포트폴리오 실전 배분",
    "subtitle": "처제 한과장(40대)과 아내 한실장(50대)의 포트폴리오는 왜 달라야 할까?",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "형부! 그럼 제 대출금 상황이랑 나이에 맞는 구체적인 ETF 배분 비중 알려주세요!",
      "director": "내 나이랑 소영이 나이는 은퇴까지 남은 기간이 다르니까 포트폴리오도 달라야겠지?",
      "hong": "정답이야! 44세 처제는 성장 ETF 70% + 배당 20% + 현금 10%, 52세 당신은 배당성장 50% + 지수 30% + 안전채권 20%로 세팅하면 딱이지."
    },
    "prescription": "생애 주기와 부채 상환 일정에 맞춰 나만의 최적 배분율을 완성해 봐!",
    "keyPoints": [
      "연령 및 은퇴 시점 기반 주식/채권 배분 공식",
      "대출 보유자의 안전 마진 설정법",
      "자동 리밸런싱 실행 주기"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_20/video.mp4"
  },
  {
    "id": 21,
    "slug": "ep-21-irp-vs-pension",
    "episodeNumber": 21,
    "chapterNumber": 3,
    "chapter": "제3편: 직장인 절세 & 연금 계좌 마스터클래스",
    "title": "연말정산 148만 원 환급! IRP vs 연금저축펀드",
    "subtitle": "직장인 13월의 월급을 두둑하게 만드는 연금 계좌 200% 활용법",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "연말정산 때 세금 토해냈는데, IRP랑 연금저축 넣으면 100만 원 넘게 돌려받는다고요?",
      "director": "작년에 남편이 세팅해 준 덕분에 13월의 월급 쏠쏠하게 받았잖아.",
      "hong": "연금저축 연 600만 원과 IRP 연 300만 원을 합쳐 연 900만 원을 납입하면 최대 148만 5천 원을 세금으로 돌려받아!"
    },
    "prescription": "자유로운 투자가 가능한 연금저축 600만 원을 먼저 채우고, 여유가 되면 IRP 300만 원을 채워 봐!",
    "keyPoints": [
      "연소득 5,500만 원 이하 16.5%, 초과 13.2% 세액공제율",
      "연금저축과 IRP의 안전자산 30% 룰 차이",
      "중도 인출 가능 여부 비교"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_21/video.mp4"
  },
  {
    "id": 22,
    "slug": "ep-22-isa-guide",
    "episodeNumber": 22,
    "chapterNumber": 3,
    "chapter": "제3편: 직장인 절세 & 연금 계좌 마스터클래스",
    "title": "만능 절세 통장 ISA 200% 활용하는 법",
    "subtitle": "일반형 200만 원, 서민형 400만 원 비과세 + 초과분 9.9% 분리과세",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "ISA 통장 만들라고 은행에서 문자 왔는데, 이게 왜 필수 통장인가요?",
      "director": "수익 난 거랑 손실 난 거 합쳐서 세금 매겨준다는 게 ISA 맞지?",
      "hong": "그렇지! 손익 통산과 비과세 혜택이 있어서, 3년 만기 후 연금계좌로 전환하면 추가 세액공제 300만 원까지 챙길 수 있는 치트키 통장이야."
    },
    "prescription": "중기 목돈 마련과 국내 상장 미국 지수 ETF 투자는 무조건 중개형 ISA에서 시작해!",
    "keyPoints": [
      "중개형 ISA 개설 및 납입 한도(연 2,000만 원)",
      "손익 통산으로 세금 줄이는 원리",
      "만기 자금 연금 전환 세액공제 꿀팁"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_22/video.mp4"
  },
  {
    "id": 23,
    "slug": "ep-23-us-etf-in-pension",
    "episodeNumber": 23,
    "chapterNumber": 3,
    "chapter": "제3편: 직장인 절세 & 연금 계좌 마스터클래스",
    "title": "연금계좌에서 미국 지수 ETF를 담아야 하는 이유",
    "subtitle": "배당소득세 15.4% 원천징수 없이 100% 재투자되는 과세이연의 기적",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "미국 직투로 SPY 사면 양도세 22%인데, 국내 상장 미국 ETF는 연금에서 사면 어떻게 돼요?",
      "director": "세금을 나중에 연금 받을 때 아주 낮게 뗀다고 들었어.",
      "hong": "맞아! 연금계좌에서는 매매차익과 배당금에 당장 세금을 0원도 안 떼고 전액 복리로 재투자된 뒤, 나중에 3.3~5.5% 저율 연금소득세만 내면 돼."
    },
    "prescription": "과세이연 복리 효과가 가장 극대화되는 미국 대표지수 ETF를 연금계좌의 1순위로 채워 봐!",
    "keyPoints": [
      "과세이연(Tax Deferral)이 복리 수익에 미치는 영향",
      "연금 수령 시 3.3~5.5% 저율 과세",
      "사적연금 연 1,500만 원 한도 관리"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_23/video.mp4"
  },
  {
    "id": 24,
    "slug": "ep-24-db-vs-dc",
    "episodeNumber": 24,
    "chapterNumber": 3,
    "chapter": "제3편: 직장인 절세 & 연금 계좌 마스터클래스",
    "title": "퇴직연금 DB형 vs DC형, 직장인 선택 가이드",
    "subtitle": "내 임금상승률과 투자 수익률 비교로 내 퇴직금 2배 불리기",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "회사에서 DB형이랑 DC형 고르라는데 머리가 하얘져요. 특허법인 직장인은 뭐가 좋나요?",
      "director": "회사가 알아서 굴려주는 게 편하지 않아?",
      "hong": "내 임금상승률이 연 5% 이상이면 DB형이 유리하지만, 승진이 정체되거나 임금피크제가 다가온다면 DC형으로 전환해 ETF로 직접 굴려야 해."
    },
    "prescription": "임금상승률과 투자 기대수익률을 비교해서 전략적으로 DC형 전환 시점을 잡아 봐!",
    "keyPoints": [
      "DB형(확정급여형)과 DC형(확정기여형) 계산 공식",
      "임금피크제 직전 DC 전환 필수 법칙",
      "DC형 퇴직연금 내 ETF 운용법"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_24/video.mp4"
  },
  {
    "id": 25,
    "slug": "ep-25-pension-withdrawal-order",
    "episodeNumber": 25,
    "chapterNumber": 3,
    "chapter": "제3편: 직장인 절세 & 연금 계좌 마스터클래스",
    "title": "연금 인출 시기 세금 폭탄 피하는 절세 순서",
    "subtitle": "어느 계좌부터 돈을 빼야 세금을 한 푼이라도 덜 낼까?",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "나중에 55세 넘어서 연금 탈 때 세금 왕창 떼여서 후회하는 분들 많다면서요?",
      "director": "모으는 것만큼 찾는 것도 순서가 있구나.",
      "hong": "국세청이 정한 인출 순서가 있어. 세액공제 안 받은 원금, 세액공제 받은 원금, 운용수익 순으로 빠져나가고, 수령 연차를 채워야 세금을 깎아주거든."
    },
    "prescription": "연금 수령 한도 공식과 수령 10년 차 이후 퇴직소득세 50% 감면 룰을 미리 챙겨 두자!",
    "keyPoints": [
      "연금 인출 4단계 법정 순서",
      "연금수령한도(평가액 ÷ (11 - 수령연차) × 1.2)",
      "종합과세 vs 16.5% 분리과세 선택 기준"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_25/video.mp4"
  },
  {
    "id": 26,
    "slug": "ep-26-overseas-stock-tax",
    "episodeNumber": 26,
    "chapterNumber": 3,
    "chapter": "제3편: 직장인 절세 & 연금 계좌 마스터클래스",
    "title": "해외주식 양도소득세 250만 원 공제와 부부 증여 절세법",
    "subtitle": "수익 난 미국 주식, 세금 22% 합법적으로 0원으로 만드는 마법",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "미국 주식으로 1,000만 원 벌면 165만 원이나 세금 내야 하잖아요. 아까워요!",
      "director": "배우자 증여 활용하면 세금 확 줄일 수 있다고 언니한테도 알려줬잖아.",
      "hong": "맞아! 연말마다 250만 원 기본공제를 활용해 매도 후 재매수하거나, 수익이 큰 주식은 배우자에게 증여 후 매도하면 세금이 사라지지."
    },
    "prescription": "매년 12월 해외주식 양도세 250만 원 기본공제 활용과 배우자 증여 공제를 루틴화해 봐!",
    "keyPoints": [
      "연간 250만 원 기본공제 활용 리밸런싱",
      "배우자 6억 원 증여 이월과세 적용 기준",
      "손실 종목과 동시 매도로 손익 통산"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_26/video.mp4"
  },
  {
    "id": 27,
    "slug": "ep-27-health-insurance-tax",
    "episodeNumber": 27,
    "chapterNumber": 3,
    "chapter": "제3편: 직장인 절세 & 연금 계좌 마스터클래스",
    "title": "건강보험료 피부양자 자격 지키는 금융소득 관리",
    "subtitle": "연 2,000만 원 넘는 순간 건보료 폭탄! 은퇴자 필수 방어 가이드",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "배당 많이 받으면 건강보험료 피부양자에서 탈락해서 매달 몇십만 원씩 나온다면서요?",
      "director": "언니 친구 중에도 배당금 조금 더 받았다가 지역가입자로 털려서 고생했어.",
      "hong": "금융소득이 연 2,000만 원을 단 1원이라도 초과하면 전체 소득에 건보료가 부과돼. 사적연금이나 비과세 계좌로 미리 분산해야 해!"
    },
    "prescription": "배당금이 연 2,000만 원에 근접하면 ISA와 연금저축으로 옮겨 건보료 부과 대상에서 제외해!",
    "keyPoints": [
      "피부양자 탈락 기준(금융소득 연 2,000만 원, 연금소득 1,500만 원)",
      "사적연금소득의 건보료 미반영 장점",
      "가족 분산 명의 투자 전략"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_27/video.mp4"
  },
  {
    "id": 28,
    "slug": "ep-28-monthly-dividend-system",
    "episodeNumber": 28,
    "chapterNumber": 3,
    "chapter": "제3편: 직장인 절세 & 연금 계좌 마스터클래스",
    "title": "월배당 ETF로 제2의 월급 만들기 실전",
    "subtitle": "매달 통장에 50만 원, 100만 원씩 꽂히는 자동 캐시플로우 시스템",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "월급날 말고 매달 다른 날에 50만 원씩 배당이 들어오면 대출 이자 갚는데 너무 든든할 것 같아요.",
      "director": "그게 진짜 파이프라인이지! 마음이 여유로워지거든.",
      "hong": "월배당 ETF를 배당 지급일별로 조합하면 매주 배당금이 들어오는 촘촘한 현금흐름 파이프라인을 구축할 수 있어!"
    },
    "prescription": "배당락일과 지급 주기를 분석해 대출 상환일과 공과금 납부일에 맞춘 월배당 시스템을 짜 봐!",
    "keyPoints": [
      "월배당 ETF 캘린더 매칭 기법",
      "배당금으로 다시 주식을 사모으는 배당 드립(DRIP)",
      "실전 월 50만 원 파이프라인 예시"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_28/video.mp4"
  },
  {
    "id": 29,
    "slug": "ep-29-dca-lump-sum",
    "episodeNumber": 29,
    "chapterNumber": 3,
    "chapter": "제3편: 직장인 절세 & 연금 계좌 마스터클래스",
    "title": "목돈 마련과 분할 매수의 기술 (DCA)",
    "subtitle": "목돈 3,000만 원이 생겼다면 한 번에 넣을까, 나눠서 넣을까?",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "이번에 성과급 500만 원 나왔는데, 지금 주가 높을 때 한 번에 넣어도 될지 너무 떨려요.",
      "director": "한 번에 샀다가 다음 날 떨어지면 잠 못 자지. 나눠 사는 게 속 편해.",
      "hong": "통계적으로는 거치식이 유리할 때가 많지만, 멘탈을 지키는 데는 6~12개월 분할 매수가 압도적으로 우월해."
    },
    "prescription": "목돈은 단기 국채나 파킹통장에 넣어두고 6개월 동안 주간 단위로 쪼개어 분할 매수해 봐!",
    "keyPoints": [
      "거치식(Lump-sum) vs 적립식(DCA) 시뮬레이션 비교",
      "하락장 평단가 인하 효과(Cost Averaging)",
      "멘탈 붕괴를 방지하는 분할 매수 규칙"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_29/video.mp4"
  },
  {
    "id": 30,
    "slug": "ep-30-debt-vs-invest",
    "episodeNumber": 30,
    "chapterNumber": 3,
    "chapter": "제3편: 직장인 절세 & 연금 계좌 마스터클래스",
    "title": "처제 한과장의 주담대 상환 vs 연금저축 납입 황금비율",
    "subtitle": "대출 이자율 4.2% vs 투자 기대수익률 7%, 무엇을 먼저 갚아야 할까?",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "형부! 제 제일 큰 고민이에요. 매달 남는 여유 돈으로 주담대 원금을 갚을까요, ETF를 살까요?",
      "director": "빚부터 다 갚고 투자해야 마음이 편하지 않아?",
      "hong": "대출 상환은 확정 수익률 4.2%고, 연금저축은 세액공제 16.5% 더하기 투자수익이야. 5:5 하이브리드 배분이 가장 지혜롭지!"
    },
    "prescription": "연말정산 세액공제 한도(월 50만 원)까지만 연금에 넣고, 나머지는 대출 원금 상환에 집중해!",
    "keyPoints": [
      "대출 금리와 투자 기대수익률의 스프레드 비교",
      "세액공제 확정 환급률의 파괴력",
      "심리적 빚 부담 경감과 자산 증식의 균형"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_30/video.mp4"
  },
  {
    "id": 31,
    "slug": "ep-31-refinance-mortgage",
    "episodeNumber": 31,
    "chapterNumber": 4,
    "chapter": "제4편: 대출 상환·지출 통제와 캐시플로우 혁신",
    "title": "금리 인하기 대출 갈아타기 전략",
    "subtitle": "대환대출 인프라로 매달 이자 20만 원 아끼는 실전 스킬",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "작년에 고금리로 대출받았는데 요즘 금리 내려간다니까 배가 아파요.",
      "director": "스마트폰으로 은행 안 가고도 대출 갈아탈 수 있다며?",
      "hong": "중도상환수수료와 신규 대출 금리 차이를 비교해서 0.5%p 이상 낮출 수 있다면 당장 갈아타야 해!"
    },
    "prescription": "대출 비교 플랫폼을 정기적으로 조회해서 이자 비용을 선제적으로 다이어트해 봐!",
    "keyPoints": [
      "대환대출 인프라 앱 활용법",
      "중도상환수수료 계산과 손익분기점",
      "고정금리 vs 변동금리 선택 기준"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_31/video.mp4"
  },
  {
    "id": 32,
    "slug": "ep-32-amortization-type",
    "episodeNumber": 32,
    "chapterNumber": 4,
    "chapter": "제4편: 대출 상환·지출 통제와 캐시플로우 혁신",
    "title": "원리금 균등 vs 원금 균등, 어떤 게 나에게 유리할까?",
    "subtitle": "총이자 3,000만 원을 아끼는 상환 방식 선택의 비밀",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "대출받을 때 은행 직원이 원리금 균등으로 해줬는데, 원금 균등이 이자가 훨씬 적다면서요?",
      "director": "초기에 내는 돈이 달라서 월급 사정에 맞춰야 해.",
      "hong": "총이자 절감은 원금 균등이 압도적이지만 초기 월 상환액 부담이 커. 현금흐름이 빠듯하다면 원리금 균등으로 가고 남는 돈을 투자하는 게 맞아."
    },
    "prescription": "초기 현금흐름 압박을 이겨낼 수 있다면 원금 균등을, 여유 자금 투자를 병행한다면 원리금 균등을 선택해!",
    "keyPoints": [
      "원금 균등 상환의 총이자 절감 구조",
      "원리금 균등 상환의 현금흐름 안정성",
      "체증식 상환 방식의 장단점"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_32/video.mp4"
  },
  {
    "id": 33,
    "slug": "ep-33-emergency-fund",
    "episodeNumber": 33,
    "chapterNumber": 4,
    "chapter": "제4편: 대출 상환·지출 통제와 캐시플로우 혁신",
    "title": "비상금 통장(CMA·파킹통장) 최적 규모 설정법",
    "subtitle": "비상금이 너무 많아도 손해, 너무 적으면 주식 강제 매도!",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "비상금으로 천만 원씩 통장에 놀려두는 게 너무 아까워요.",
      "director": "갑자기 병원 가거나 부모님 일 생기면 비상금 없어서 주식 손절하게 되잖아.",
      "hong": "비상금은 고수익을 노리는 돈이 아니라 내 주식 포트폴리오를 지켜주는 안전핀이야. 월 고정지출의 딱 3~6개월 치가 황금률이지."
    },
    "prescription": "월 생활비 3~6개월 치를 CMA나 금리 높은 파킹통장에 예치해 투자 계좌와 철저히 분리해 두자!",
    "keyPoints": [
      "비상금 최적 규모 산정 공식(월 지출 × 3~6)",
      "파킹통장 및 발행어음 CMA 비교",
      "비상금 계좌의 인출 규칙"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_33/video.mp4"
  },
  {
    "id": 34,
    "slug": "ep-34-credit-score",
    "episodeNumber": 34,
    "chapterNumber": 4,
    "chapter": "제4편: 대출 상환·지출 통제와 캐시플로우 혁신",
    "title": "신용점수 관리와 대출 한도 극대화 꿀팁",
    "subtitle": "신용점수 1점 차이로 금리 0.3%가 바뀐다! 올크레딧 950점 만들기",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "신용카드 많이 쓰면 신용점수 떨어진다는 소문이 있던데 진짜예요?",
      "director": "카드 한도 꽉 채워 쓰면 점수 깎인다고 들었어.",
      "hong": "신용카드 한도의 30~50%만 건전하게 사용하고 선결제하는 습관을 들이면 신용점수가 빠르게 올라서 대출 금리 혜택을 받을 수 있어."
    },
    "prescription": "체크카드와 신용카드를 황금비율로 혼용하고, 소액 연체라도 절대 만들지 마!",
    "keyPoints": [
      "신용카드 한도 대비 이용률 관리법",
      "비금융 정보(통신비, 건보료 납부내역) 등록 가점",
      "대출 심사 시 유리한 신용점수대"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_34/video.mp4"
  },
  {
    "id": 35,
    "slug": "ep-35-four-bank-accounts",
    "episodeNumber": 35,
    "chapterNumber": 4,
    "chapter": "제4편: 대출 상환·지출 통제와 캐시플로우 혁신",
    "title": "가계부 없이 통장 4개로 끝내는 자동 지출 통제",
    "subtitle": "급여 ➔ 고정비 ➔ 생활비 ➔ 비상금, 돈이 알아서 모이는 시스템",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "가계부 앱 깔아놓고 3일 만에 포기했어요. 귀찮아서 못 쓰겠어요.",
      "director": "나도 써봤는데 쓰는 것만으로는 돈이 안 줄더라고.",
      "hong": "가계부는 적는 게 아니라 통장 쪼개기로 자동화하는 거야. 월급날 고정비와 투자 통장으로 자동이체되고 남은 돈만 쓰는 게 정답이지!"
    },
    "prescription": "급여일 다음 날 투자금과 고정지출이 자동 이체되는 4통장 분리 시스템을 오늘 바로 구축해 봐!",
    "keyPoints": [
      "급여통장(수문장)과 고정비통장 분리",
      "소비통장(체크카드 연동) 한도 강제",
      "남는 돈 자동 저축 파이프라인"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_35/video.mp4"
  },
  {
    "id": 36,
    "slug": "ep-36-minus-bankbook",
    "episodeNumber": 36,
    "chapterNumber": 4,
    "chapter": "제4편: 대출 상환·지출 통제와 캐시플로우 혁신",
    "title": "마이너스 통장의 올바른 사용법과 치명적 함정",
    "subtitle": "편리하다고 쓰다간 복리 이자 눈덩이! 비상용 마통 관리 수칙",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "마통은 이자가 쓴 만큼만 나가니까 비상금 대신 마통 뚫어놓으면 편하지 않나요?",
      "director": "그게 내 돈인 줄 알고 쓰다가 빚만 늘어난 사람들 많이 봤다.",
      "hong": "마이너스 통장은 한도 자체가 대출로 잡혀 DSR 규제에 걸리고, 하루만 지나도 복리로 이자가 붙어. 진짜 비상시에만 써야 해!"
    },
    "prescription": "마이너스 통장은 한도만 열어두고 평소 잔고를 0원으로 유지하는 게 철칙이야!",
    "keyPoints": [
      "DSR(총부채원리금상환비율) 산정 시 마통의 불이익",
      "복리 계산되는 마통 이자 구조",
      "마통 탈출을 위한 스노우볼 상환법"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_36/video.mp4"
  },
  {
    "id": 37,
    "slug": "ep-37-children-education-gift",
    "episodeNumber": 37,
    "chapterNumber": 4,
    "chapter": "제4편: 대출 상환·지출 통제와 캐시플로우 혁신",
    "title": "자녀 교육비 마련과 어린이 증여 비과세 플랜",
    "subtitle": "미성년자 10년마다 2,000만 원 비과세 증여로 20살에 1억 만들어주기",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "언니는 조카들 대학 등록금이랑 결혼 자금 어떻게 준비하고 있어?",
      "director": "남편이 아이들 태어났을 때부터 미국 ETF 증여 통장 만들어줘서 꾸준히 굴리고 있지.",
      "hong": "태어나자마자 2천만 원, 10살에 2천만 원 증여 신고 후 미국 지수 ETF를 사주면 성인이 될 때 비과세로 1억 원이 넘는 자산이 완성돼!"
    },
    "prescription": "국세청 홈택스에서 10년 주기 증여 신고를 완료하고 장기 복리 ETF를 사서 든든하게 묻어둬!",
    "keyPoints": [
      "미성년 자녀 10년 2,000만 원 공제 한도",
      "증여세 신고 후 발생한 투자 수익은 비과세",
      "어린이 해외주식 계좌 개설법"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_37/video.mp4"
  },
  {
    "id": 38,
    "slug": "ep-38-living-cost-diet",
    "episodeNumber": 38,
    "chapterNumber": 4,
    "chapter": "제4편: 대출 상환·지출 통제와 캐시플로우 혁신",
    "title": "아내 한실장의 살림 노하우: 물가를 이기는 소비 다이어트",
    "subtitle": "숨만 쉬어도 나가는 구독료와 배달비, 월 40만 원 줄이는 실전 팁",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "언니는 피비 남편이랑 살면서 생활비 관리 어떻게 해? 난 매달 어디로 돈이 새는지 모르겠어.",
      "director": "OTT랑 정기 구독 서비스부터 정리하고, 일주일 냉파(냉장고 파먹기)만 해도 40만 원이 세이브돼.",
      "hong": "투자 수익률을 높이는 것보다 고정 지출 30만 원을 줄이는 게 자산 증식 속도를 2배나 빠르게 만들어 줘."
    },
    "prescription": "카드 명세서에서 자동 결제되는 구독 서비스를 전수 조사해서 안 쓰는 건 오늘 바로 해지해!",
    "keyPoints": [
      "잠자는 정기 구독료 일제 정리",
      "식비 방어를 위한 주간 장보기 루틴",
      "스트레스 없는 소비 통제 비결"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_38/video.mp4"
  },
  {
    "id": 39,
    "slug": "ep-39-insurance-remodeling",
    "episodeNumber": 39,
    "chapterNumber": 4,
    "chapter": "제4편: 대출 상환·지출 통제와 캐시플로우 혁신",
    "title": "보험 리모델링으로 매달 새어나가는 고정비 잡기",
    "subtitle": "저축성 보험의 환상을 깨고 실손+3대 질병 진단비로 슬림화하기",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "보험료로만 매달 40만 원씩 나가는데, 지인이 들어달래서 든 거라 해지도 못 하겠어요.",
      "director": "지인 부탁으로 든 보험이 제일 돈 아까운 거야. 홍선생한테 진단받고 다 다이어트했잖아.",
      "hong": "보험은 저축이 아닌 비용이야. 실손의료비와 암·뇌·심장 3대 진단비 위주로 월 소득의 5~7% 이내로 슬림하게 리모델링해야 해."
    },
    "prescription": "해약 환급금 손실을 감수하더라도 불필요한 종신·저축 보험은 정리하고 ETF 투자금으로 전환해 봐!",
    "keyPoints": [
      "적정 보험료 가이드라인(월 소득의 5~7%)",
      "중복 보장 및 갱신형 특약 다이어트",
      "순수 보장형 보험의 가성비"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_39/video.mp4"
  },
  {
    "id": 40,
    "slug": "ep-40-ten-year-cashflow",
    "episodeNumber": 40,
    "chapterNumber": 4,
    "chapter": "제4편: 대출 상환·지출 통제와 캐시플로우 혁신",
    "title": "순자산 10억 달성을 위한 10년 현금흐름 로드맵",
    "subtitle": "막연한 부자의 꿈을 구체적인 숫자로 엑셀화하는 10년 마일스톤",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "형부! 저도 10년 뒤에는 순자산 10억 넘겨서 경제적 자유를 누리고 싶어요. 가능할까요?",
      "director": "목표가 구체적이어야 매달 버티는 힘이 생기더라고.",
      "hong": "충분히 가능해! 연 1,500만 원 저축에 연 복리 8% 포트폴리오, 부동산 부채 상환이 결합되면 10년 뒤 자산 곡선이 수직 상승하거든!"
    },
    "prescription": "매년 1회 자산 대차대조표를 작성하고 10년 마일스톤 달성 여부를 피비와 함께 점검해 봐!",
    "keyPoints": [
      "순자산(총자산 - 총부채) 계산표 만들기",
      "10년 복리 시뮬레이션 마일스톤",
      "목표 달성을 위한 동기부여 시스템"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_40/video.mp4"
  },
  {
    "id": 41,
    "slug": "ep-41-crash-reaction",
    "episodeNumber": 41,
    "chapterNumber": 5,
    "chapter": "제5편: 시장 폭락 대응과 평생 자산관리 멘탈 케어",
    "title": "주식시장 폭락장에서 절대 하지 말아야 할 3가지",
    "subtitle": "공포에 질려 바닥에서 패닉 셀(Panic Sell)하면 영원히 손실 확정",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "계좌가 파란불로 도배되고 -20% 찍히면 무서워서 다 팔아버리고 싶어요!",
      "director": "그때 파는 사람이 제일 바보야. 팔지 않으면 손실이 확정된 게 아니거든.",
      "hong": "폭락장에서 절대 패닉 셀하면 안 돼! 주가 창을 끄고 현금 비중을 점검하면서, 역사적으로 모든 폭락은 신고가로 회복됐다는 사실을 기억해."
    },
    "prescription": "하락장은 좋은 자산을 가장 싸게 살 수 있는 정기 바겐세일 기간이라는 걸 꼭 기억해!",
    "keyPoints": [
      "패닉 셀이 초래하는 복리 엔진 영구 파괴",
      "계좌 삭제 앱 설치와 의도적 거리두기",
      "하락장 평균 회복 기간 데이터"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_41/video.mp4"
  },
  {
    "id": 42,
    "slug": "ep-42-fear-and-greed",
    "episodeNumber": 42,
    "chapterNumber": 5,
    "chapter": "제5편: 시장 폭락 대응과 평생 자산관리 멘탈 케어",
    "title": "공포 탐욕 지수(Fear & Greed)를 활용한 저점 분할 매수",
    "subtitle": "시장이 극단적 공포(Extreme Fear)에 빠질 때 담대하게 분할 매수하기",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "언제가 바닥인지 알 수가 없는데 언제 추가 매수를 시작해야 하나요?",
      "director": "CNN 공포탐욕지수 20 밑으로 내려가면 홍선생이 항상 매수 준비하라고 했잖아.",
      "hong": "바닥을 정확히 맞히는 건 신의 영역이지만, 공포탐욕지수 25 이하의 극단적 공포 구간에서 기계적으로 분할 매수하면 승률이 90%를 넘어!"
    },
    "prescription": "감정을 배제하고 CNN 공포탐욕지수 20선에서 5회 분할 매수 규칙을 기계적으로 실행해 봐!",
    "keyPoints": [
      "CNN 공포탐욕지수의 7대 구성 지표",
      "극단적 공포 구간에서의 역사적 수익률 통계",
      "룰 기반 기계적 분할 매수 전략"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_42/video.mp4"
  },
  {
    "id": 43,
    "slug": "ep-43-rebalancing-miracle",
    "episodeNumber": 43,
    "chapterNumber": 5,
    "chapter": "제5편: 시장 폭락 대응과 평생 자산관리 멘탈 케어",
    "title": "하락장을 버티게 해주는 리밸런싱의 기적",
    "subtitle": "많이 오른 자산을 팔아 떨어진 자산을 채우는 기계적 자산배분",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "리밸런싱이란 말을 자주 듣는데, 왜 수익 난 주식을 팔아서 채권을 사야 하죠?",
      "director": "비쌀 때 팔고 쌀 때 사는 걸 사람이 머리로 못 하니까 규칙으로 하는 거지.",
      "hong": "정답이야! 정기 리밸런싱은 본능을 거슬러 비싼 자산을 고점에서 팔고 싼 자산을 저점에서 사들이는 자동 승리 공식이지."
    },
    "prescription": "매년 생일이나 분기 말에 1회 포트폴리오 비중을 원래 목표치로 되돌리는 리밸런싱을 실천해 봐!",
    "keyPoints": [
      "주기적 리밸런싱(주기법)과 밴드 리밸런싱(비율법)",
      "리밸런싱 보너스(수익률 증대 효과)",
      "세금 고려한 리밸런싱 팁"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_43/video.mp4"
  },
  {
    "id": 44,
    "slug": "ep-44-fomo-cure",
    "episodeNumber": 44,
    "chapterNumber": 5,
    "chapter": "제5편: 시장 폭락 대응과 평생 자산관리 멘탈 케어",
    "title": "FOMO(고립공포감)와 뇌동매매를 잠재우는 심리 처방전",
    "subtitle": "친구의 코인 대박 소식에 흔들리지 않는 내면의 중심 잡기",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "옆자리 김 대리가 테마주로 천만 원 벌었다고 자랑하는데 배가 너무 아파서 미치겠어요!",
      "director": "남의 떡이 커 보이는 법이야. 그 대리가 잃었을 때는 말 안 했을걸?",
      "hong": "남과 비교하는 순간 내 자산관리는 망가져. 남의 화려한 홈런에 흔들리지 말고, 나만의 꾸준한 안타로 점수를 쌓아야 해!"
    },
    "prescription": "수익 인증 글과 오픈채팅방 소음을 멀리하고 나만의 장기 목표에만 집중해!",
    "keyPoints": [
      "행동경제학적 편향: FOMO와 결과 편향",
      "침묵하는 다수의 손실자들(생존자 편향)",
      "나만의 투자 선언문(IPS) 작성"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_44/video.mp4"
  },
  {
    "id": 45,
    "slug": "ep-45-turn-off-chart",
    "episodeNumber": 45,
    "chapterNumber": 5,
    "chapter": "제5편: 시장 폭락 대응과 평생 자산관리 멘탈 케어",
    "title": "주가 창 끄고 일상에 집중하는 시스템 투자법",
    "subtitle": "매일 호가창을 들여다보는 사람치고 부자 된 사람 없습니다",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "일하다가도 10분마다 주가 확인하고 밤에 미국장 시작하면 잠을 못 자요.",
      "director": "그렇게 피폐해져서 일도 안 되고 건강만 상해. 자동 이체 걸어두고 잊고 살아!",
      "hong": "자산관리가 내 삶을 지배하게 두지 마. 본업에서 내 가치를 높이고, 금융투자는 자동 시스템에 맡겨두는 게 진짜 부자의 방식이야."
    },
    "prescription": "미국 지수 ETF 자동 적립식 매수를 걸어두고, 본업과 일상에 집중하며 꾸준히 자산을 키워 봐!",
    "keyPoints": [
      "근로소득의 소중함과 본업 집중의 가치",
      "시장 확인 빈도와 투자 만족도의 반비례 관계",
      "자동화된 부의 시스템 구축"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_45/video.mp4"
  },
  {
    "id": 46,
    "slug": "ep-46-guru-blind-faith",
    "episodeNumber": 46,
    "chapterNumber": 5,
    "chapter": "제5편: 시장 폭락 대응과 평생 자산관리 멘탈 케어",
    "title": "전문가의 말을 맹신하면 안 되는 이유",
    "subtitle": "내 돈에 대한 최종 책임은 오직 나 자신에게만 있습니다",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "유명 유튜버가 하반기에 폭락 온다고 현금화하라는데 형부 말 들을까요, 그분 말 들을까요?",
      "director": "작년에도 폭락 온다고 했다가 불장 왔잖아! 예측은 아무도 못 맞춰.",
      "hong": "월가의 최고 경제학자들도 미래를 맞히지 못해. 예측에 기대지 말고 어떤 시장이 와도 살아남는 자산배분 시스템을 믿어야 해!"
    },
    "prescription": "시장 예측가들의 공포 마케팅을 멀리하고, 검증된 자산배분 원칙에만 의지해!",
    "keyPoints": [
      "경제 전망 예측의 한계와 적중률 통계",
      "공포를 파는 금융 미디어의 비즈니스 모델",
      "자기주도적 투자 원칙의 중요성"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_46/video.mp4"
  },
  {
    "id": 47,
    "slug": "ep-47-buffett-munger-wisdom",
    "episodeNumber": 47,
    "chapterNumber": 5,
    "chapter": "제5편: 시장 폭락 대응과 평생 자산관리 멘탈 케어",
    "title": "워런 버핏과 찰리 멍거의 자산관리 불변의 지혜",
    "subtitle": "규칙 1: 절대 돈을 잃지 마라. 규칙 2: 규칙 1을 절대 잊지 마라.",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "워런 버핏 할아버지는 평생 동안 어떻게 저렇게 성공할 수 있었을까요?",
      "director": "무리하지 않고 아는 것에만 투자하고 끝까지 살아남았기 때문이지.",
      "hong": "버핏의 위대함은 최고 수익률이 아니라 70년 동안 시장에서 퇴장당하지 않은 영속성에 있어. 복리는 0을 곱하는 순간 끝나거든."
    },
    "prescription": "대박을 좇기보다 회복 불가능한 손실을 피하는 데 모든 자산관리의 초점을 맞춰야 해!",
    "keyPoints": [
      "능력의 범위(Circle of Competence) 안에서만 머물기",
      "버핏이 아내에게 남긴 유언: S&P500 90% + 단기국채 10%",
      "평생 살아남는 끈기의 미학"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_47/video.mp4"
  },
  {
    "id": 48,
    "slug": "ep-48-economic-cycle",
    "episodeNumber": 48,
    "chapterNumber": 5,
    "chapter": "제5편: 시장 폭락 대응과 평생 자산관리 멘탈 케어",
    "title": "경제 위기 주기(사이클)를 내 편으로 만드는 기술",
    "subtitle": "사계절이 오가듯 금융 시장에도 봄, 여름, 가을, 겨울이 있습니다",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "지금은 경기 침체기인가요, 회복기인가요? 사계절 사이클은 어떻게 아나요?",
      "director": "겨울이 지나면 반드시 봄이 오듯이 경제도 돌고 도는 거구나.",
      "hong": "레이 달리오의 올웨더 포트폴리오처럼 경제성장과 인플레이션의 4개 국면마다 강한 자산이 달라. 사계절 내내 흔들리지 않는 포트폴리오를 만들어야 해."
    },
    "prescription": "경기를 억지로 맞히려 하지 말고, 사계절 모두에 방어막을 둔 전천후 포트폴리오를 운영해 봐!",
    "keyPoints": [
      "경제 사계절(성장/침체 × 인플레/디플레) 매트릭스",
      "계절별 우수 자산군 매칭",
      "올웨더(All-Weather) 전략의 핵심 철학"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_48/video.mp4"
  },
  {
    "id": 49,
    "slug": "ep-49-wealthy-habits",
    "episodeNumber": 49,
    "chapterNumber": 5,
    "chapter": "제5편: 시장 폭락 대응과 평생 자산관리 멘탈 케어",
    "title": "진짜 부자들의 공통적인 소비와 투자 습관",
    "subtitle": "부자처럼 보이려는 사람과 진짜 부자가 된 사람들의 결정적 차이",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "진짜 피비센터 VIP 부자들은 명품 두르고 외제차만 탈 것 같은데 실제론 어때요?",
      "director": "오히려 검소하고 자산 가치가 떨어지는 소비를 극도로 경계하더라고.",
      "hong": "맞아! 진짜 부자들은 남들에게 과시하는 소비를 하지 않아. 시간의 자유를 사기 위해 돈을 쓰고, 자본이 일하게 만드는 시스템을 구축하지."
    },
    "prescription": "소비의 쾌락보다 자산이 주는 안도감과 시간의 자유를 삶의 최우선 가치로 삼아 봐!",
    "keyPoints": [
      "감가상각되는 사치품과 증식하는 자산의 대조",
      "시간의 주권을 되찾는 경제적 자유의 본질",
      "당신의 피비가 목격한 100억 자산가들의 습관"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_49/video.mp4"
  },
  {
    "id": 50,
    "slug": "ep-50-grand-finale",
    "episodeNumber": 50,
    "chapterNumber": 5,
    "chapter": "제5편: 시장 폭락 대응과 평생 자산관리 멘탈 케어",
    "title": "50주 완강! 3인 패밀리가 완성한 평생 자산관리 시스템",
    "subtitle": "조급했던 처제 한과장의 눈부신 변화, 이제 당신 차례입니다",
    "cardCount": 10,
    "hasVideo": true,
    "dialogueSummary": {
      "manager": "형부, 언니! 1년 동안 50강 완강하고 나니까 이제 대출 빚도 무섭지 않고 제 포트폴리오가 너무 든든해요!",
      "director": "소영이가 이제 언니보다 경제 지표를 더 잘 보더라고. 정말 대견해!",
      "hong": "처제, 1년 동안 훌륭하게 완주했어! 이제 흔들리지 않는 평생 금융 나침반을 얻은 거야. 우리 가족의 자산관리는 이제부터 평생 탄탄대로야."
    },
    "prescription": "배운 원칙을 평생 꾸준히 반복해 봐! 당신의 피비가 우리 가족의 든든한 동반자가 되어 줄게!",
    "keyPoints": [
      "50주 자산관리 선행학습 핵심 3대 원칙 총정리",
      "평생 리밸런싱 및 점검 체크리스트",
      "당신의 피비와 함께하는 다음 여정"
    ],
    "pdfAvailable": true,
    "videoUrl": "https://vypehsjeufupmrpgcsbd.supabase.co/storage/v1/object/public/upload/learning/ep_50/video.mp4"
  }
];

export const LEARNING_CHAPTERS: LearningChapter[] = [
  {
    id: 1,
    title: '제1편: 실전 매매 전에 알아야 할 것들',
    description: '조급한 매수 버튼을 멈추고 숲부터 보는 거시경제 분석과 자산관리 5원칙',
    range: '01강 ~ 10강',
    episodes: LEARNING_EPISODES.slice(0, 10),
  },
  {
    id: 2,
    title: '제2편: 글로벌 ETF와 자산배분 실전 투시',
    description: 'S&P500부터 배당성장, 채권, 금까지 ETF 속을 엑스레이로 뜯어보는 실전 배분',
    range: '11강 ~ 20강',
    episodes: LEARNING_EPISODES.slice(10, 20),
  },
  {
    id: 3,
    title: '제3편: 직장인 절세 & 연금 계좌 마스터클래스',
    description: '연말정산 148만 원 환급 IRP, ISA, 연금저축펀드 3대 절세 바구니 200% 활용법',
    range: '21강 ~ 30강',
    episodes: LEARNING_EPISODES.slice(20, 30),
  },
  {
    id: 4,
    title: '제4편: 대출 상환·지출 통제와 캐시플로우 혁신',
    description: '대출 이자 다이어트와 통장 쪼개기, 자녀 증여로 완성하는 10년 현금흐름 로드맵',
    range: '31강 ~ 40강',
    episodes: LEARNING_EPISODES.slice(30, 40),
  },
  {
    id: 5,
    title: '제5편: 시장 폭락 대응과 평생 자산관리 멘탈 케어',
    description: '폭락장 극복 멘탈과 워런 버핏의 지혜, 흔들리지 않는 평생 시스템 투자 완성',
    range: '41강 ~ 50강',
    episodes: LEARNING_EPISODES.slice(40, 50),
  },
];

export interface MasterProfile {
  slug: string;
  nameKo: string;
  nameEn: string;
  title: string;
  era: string;
  largeAvatar: string;
  bio: string;
  philosophy: string[];
  appliedRule: string;
  representativeBook: string;
}

const MASTER_PROFILE_LIST: MasterProfile[] = [
  {
    slug: 'buffett',
    nameKo: '워런 버핏',
    nameEn: 'Warren Buffett',
    title: '장기 복리·경제적 해자 가치투자의 거장',
    era: '1930~ · 버크셔 해서웨이 회장',
    largeAvatar: '/avatars/masters-large/buffett.webp',
    bio: '벤자민 그레이엄의 제자로 출발해 찰리 멍거와 함께 버크셔 해서웨이를 세계적 투자 지주회사로 키워낸 인물입니다. 단기 시세 예측보다 이해할 수 있는 우량 기업을 합리적 가격에 사서 오래 보유하는 원칙으로 60년 가까이 탁월한 복리 성과를 쌓아 왔습니다.',
    philosophy: [
      '경쟁자가 쉽게 따라 할 수 없는 강력한 경제적 해자(브랜드, 네트워크 효과, 원가 우위)를 갖춘 기업을 선호합니다.',
      '높은 자기자본이익률(ROE), 일관된 잉여현금흐름, 낮은 부채비율처럼 시간이 지나도 훼손되지 않는 펀더멘털을 중시합니다.',
      '경영진의 자본 배분 능력과 주주 친화적 태도를 확인하고, 내재가치 대비 충분한 안전마진이 있을 때 매수합니다.',
    ],
    appliedRule: '이 종목의 ROE 지속성, 영업이익률 안정성, 잉여현금흐름 창출력 및 부채 건전성을 중심으로 장기 보유 가치가 있는지를 점검하고, 현재 시가총액이 내재가치 대비 합리적인 구간인지 판단합니다.',
    representativeBook: '버크셔 해서웨이 주주서한',
  },
  {
    slug: 'munger',
    nameKo: '찰리 멍거',
    nameEn: 'Charlie Munger',
    title: '다학제적 사고와 고품질 복리투자의 설계자',
    era: '1924~2023 · 버크셔 해서웨이 전 부회장',
    largeAvatar: '/avatars/masters-large/munger.webp',
    bio: '하버드 로스쿨 출신 변호사였으나 투자에 눈을 떠 워런 버핏의 평생 파트너로 활약했습니다. 싸구려 기업을 고르는 기존 방식에서 벗어나 훌륭한 기업을 적당한 가격에 사는 질적 가치투자 철학을 확립하는 데 결정적인 역할을 했습니다.',
    philosophy: [
      '실패 요인을 먼저 거꾸로 따져보는 역발상 사고(Invert, always invert)로 치명적인 투자 실수를 피합니다.',
      '경제학뿐 아니라 심리학, 물리학, 생물학 등 다양한 분야의 멘탈 모델을 결합해 기업의 본질을 입체적으로 봅니다.',
      '가격이 다소 비싸 보이더라도 자본수익률이 압도적으로 높고 성장 여력이 큰 일류 기업에 집중합니다.',
    ],
    appliedRule: '이 종목의 투하자본수익률(ROIC)과 사업 모델의 단순성·지속성을 살피며, 경쟁 심화나 자본 배분 실패 같은 잠재적 리스크 요인이 밸류에이션에 충분히 반영되었는지 진단합니다.',
    representativeBook: '가난한 찰리의 연감',
  },
  {
    slug: 'graham',
    nameKo: '벤자민 그레이엄',
    nameEn: 'Benjamin Graham',
    title: '가치투자와 증권분석의 아버지',
    era: '1894~1976 · 컬럼비아대 교수·그레이엄 뉴먼 창립',
    largeAvatar: '/avatars/masters-large/graham.webp',
    bio: '대공황 시기의 뼈아픈 경험을 토대로 감정이 아닌 숫자와 자산가치에 기반한 체계적인 증권분석을 정립했습니다. 워런 버핏 등 수많은 거장들을 길러낸 현대 가치투자 이론의 출발점입니다.',
    philosophy: [
      '주식의 시장가격과 내재가치의 차이를 뜻하는 안전마진(Margin of Safety)을 투자 제1원칙으로 삼습니다.',
      '미스터 마켓(시장)의 변덕에 휘둘리지 않고, 비관론이 과도해져 자산가치보다 싸게 거래될 때만 매수합니다.',
      '유동비율, 부채비율, 연속 배당 및 이익 안정성 등 객관적인 재무 기준으로 원금 손실 가능성을 통제합니다.',
    ],
    appliedRule: '이 종목의 순자산 대비 주가 수준(PBR), 이익 대비 가격(PER), 유동비율 및 장기 이익 안정성을 계량적으로 검증해 보수적인 관점에서 안전마진이 확보되었는지를 평가합니다.',
    representativeBook: '현명한 투자자',
  },
  {
    slug: 'lynch',
    nameKo: '피터 린치',
    nameEn: 'Peter Lynch',
    title: '생활 밀착형 성장가치투자의 전설',
    era: '1944~ · 전 피델리티 마젤란 펀드 매니저',
    largeAvatar: '/avatars/masters-large/lynch.webp',
    bio: '1977년부터 1990년까지 피델리티 마젤란 펀드를 운용하며 연평균 29%가 넘는 전설적인 수익률을 기록했습니다. 개인 투자자가 일상 속 변화와 사업 스토리를 먼저 발견하면 월스트리트 전문가보다 앞설 수 있다고 강조했습니다.',
    philosophy: [
      '자신이 잘 이해할 수 있는 사업 모델을 가진 기업, 즉 스토리가 명확하고 단순한 기업에 투자합니다.',
      'PER을 이익성장률로 나눈 PEG 지표를 활용해 성장성 대비 저평가된 기업(GARP)을 발굴합니다.',
      '재고 증가 속도, 부채 수준, 매출 구성 변화를 꼼꼼히 확인하며 성장 단계가 꺾이기 전에 대응합니다.',
    ],
    appliedRule: '이 종목의 이익 성장률 대비 현재 밸류에이션(PEG)이 매력적인지, 매출 성장과 영업이익 증가 속도가 보조를 맞추며 건전한 사업 확장을 이어가는지 점검합니다.',
    representativeBook: '전설로 떠나는 월가의 영웅',
  },
  {
    slug: 'fisher',
    nameKo: '필립 피셔',
    nameEn: 'Philip Fisher',
    title: '질적 성장주 분석과 사실수집(Scuttlebutt)의 개척자',
    era: '1907~2004 · 피셔 앤 컴퍼니 창립자',
    largeAvatar: '/avatars/masters-large/fisher.webp',
    bio: '숫자에 나타난 과거 실적보다 앞으로 수년간 성장할 수 있는 기업의 역량에 주목한 성장투자의 선구자입니다. 워런 버핏이 자신의 투자 철학의 상당 부분을 피셔에게 빚졌다고 밝힐 만큼 큰 영향을 미쳤습니다.',
    philosophy: [
      '향후 수년간 매출이 꾸준히 늘어날 수 있는 시장 잠재력과 신제품·신기술 개발 역량을 중시합니다.',
      '경쟁사, 고객사, 공급사 등 주변 생태계를 폭넓게 확인하는 사실수집(Scuttlebutt)으로 기업의 평판과 실행력을 검증합니다.',
      '매출액 대비 연구개발(R&D) 투자 효율과 높은 영업이익률, 진정성 있는 경영진을 갖춘 기업을 장기 보유합니다.',
    ],
    appliedRule: '이 종목의 매출 성장 탄력성, 연구개발(R&D) 투자 비중과 이익률 추이를 통해 장기적으로 시장을 선도할 수 있는 질적 경쟁력을 보유했는지 평가합니다.',
    representativeBook: '위대한 기업에 투자하라',
  },
  {
    slug: 'templeton',
    nameKo: '존 템플턴',
    nameEn: 'John Templeton',
    title: '글로벌 역발상 가치투자의 개척자',
    era: '1912~2008 · 템플턴 그로스 펀드 창립자',
    largeAvatar: '/avatars/masters-large/templeton.webp',
    bio: '제2차 세계대전 직전 극도로 저평가된 저가주에 분산 투자해 자본을 키웠고, 전후 미국 밖 글로벌 시장으로 눈을 돌린 최초의 투자자 중 한 명입니다. 냉철한 절제력과 인내로 극단적 비관의 시점을 기회로 바꾸었습니다.',
    philosophy: [
      '모두가 공포에 질려 매도하는 극단적 비관의 시점에 매수하고, 낙관이 정점에 달했을 때 비중을 줄입니다.',
      '특정 국가나 섹터에 갇히지 않고 전 세계와 전 산업에서 상대적으로 가장 저평가된 자산을 찾습니다.',
      '장기 이익 전망치(미래 예상 PER) 대비 현재 가격이 얼마나 할인되어 있는지 냉정하게 비교합니다.',
    ],
    appliedRule: '이 종목의 현재 주가가 과거 평균 및 업종 평균 대비 과도하게 위축되어 있는지, 혹은 과열 구간에 진입했는지를 역발상 관점의 밸류에이션 지표로 살핍니다.',
    representativeBook: '존 템플턴의 영혼이 있는 투자',
  },
  {
    slug: 'dreman',
    nameKo: '데이비드 드레먼',
    nameEn: 'David Dreman',
    title: '행동재무학 기반 역발상 가치투자의 대가',
    era: '1936~ · 드레먼 밸류 매니지먼트 창립자',
    largeAvatar: '/avatars/masters-large/dreman.webp',
    bio: '심리학이 금융시장에 미치는 영향을 오랜 기간 실증적으로 연구한 역발상 투자의 대표적 인물입니다. 시장이 인기 성장주에 과도한 기대를 걸고 비인기 우량주에는 지나치게 가혹하게 반응하는 경향을 수익 기회로 삼았습니다.',
    philosophy: [
      '저PER, 저PBR, 저PCR(주가현금흐름비율)과 높은 배당수익률을 동시에 충족하는 소외된 우량주를 선별합니다.',
      '투자자와 애널리스트의 이익 예측은 자주 빗나가므로, 낙관적 전망보다 검증된 저평가 지표를 우선합니다.',
      '재무 구조가 탄탄한 대형주 위주로 분산 투자해, 시장 심리가 정상화될 때까지 흔들림 없이 버팁니다.',
    ],
    appliedRule: '이 종목의 PER, PBR, 현금흐름 배수와 배당 매력도를 시장 기대치와 비교하여, 투자 심리 과열에 따른 하락 위험이 낮은지 또는 과도한 소외 구간인지 점검합니다.',
    representativeBook: '역발상 투자',
  },
  {
    slug: 'neff',
    nameKo: '존 네프',
    nameEn: 'John Neff',
    title: '저PER 총수익률 투자의 장인',
    era: '1931~2019 · 전 뱅가드 윈저 펀드 매니저',
    largeAvatar: '/avatars/masters-large/neff.webp',
    bio: '31년간 뱅가드 윈저 펀드를 운용하며 시장 평균을 꾸준히 앞선 저평가 투자의 교과서 같은 인물입니다. 화려한 유행주보다 튼튼한 이익 성장과 배당을 겸비한 소외된 기업을 차분히 매수했습니다.',
    philosophy: [
      '시장 평균보다 낮은 PER에 거래되면서도 일정 수준 이상의 이익 성장을 이어가는 기업을 찾습니다.',
      '이익성장률에 배당수익률을 더한 값을 PER로 나눈 총수익률 비율(Total Return Ratio)을 핵심 잣대로 삼습니다.',
      '예상 외의 악재로 잠시 꺾인 우량 기업을 선별하되, 사업 본질의 훼손 여부를 엄격히 구분합니다.',
    ],
    appliedRule: '이 종목의 예상 이익 성장률과 배당수익률의 합이 현재 PER 대비 충분히 높은 총수익률을 제공하는지 정량적으로 계산해 매력도를 평가합니다.',
    representativeBook: '존 네프, 가치투자를 말하다',
  },
  {
    slug: 'dorsey',
    nameKo: '팻 도시',
    nameEn: 'Pat Dorsey',
    title: '경제적 해자 프레임워크의 체계화 주역',
    era: '1970~ · 도시 애셋 매니지먼트 창립자',
    largeAvatar: '/avatars/masters-large/dorsey.webp',
    bio: '글로벌 리서치 기관 모닝스타의 주식리서치 총괄을 역임하며 경제적 해자(Economic Moat) 분석 체계를 대중화했습니다. 좋은 기업과 훌륭한 기업을 가르는 구조적 경쟁우위를 명확한 기준으로 분류해 널리 인정받았습니다.',
    philosophy: [
      '무형자산(브랜드·특허), 전환비용, 네트워크 효과, 원가 우위라는 네 가지 핵심 원천으로 해자를 판별합니다.',
      '해자가 있는 기업이라도 과도한 가격에 사면 수익률이 떨어지므로, 밸류에이션 규율을 함께 지킵니다.',
      'ROIC가 자본비용(WACC)을 꾸준히 상회하는지 확인해 경쟁우위가 실제 숫자로 증명되는지 검증합니다.',
    ],
    appliedRule: '이 종목의 매출총이익률, 영업이익률 유지력과 ROIC 수준을 바탕으로 구조적 경제적 해자의 강도를 진단하고, 그 해자 대비 현재 주가가 적절한지 평가합니다.',
    representativeBook: '경제적 해자',
  },
  {
    slug: 'damodaran',
    nameKo: '아스워드 다모다란',
    nameEn: 'Aswath Damodaran',
    title: '월스트리트의 밸류에이션 교수',
    era: '1957~ · 뉴욕대 스턴경영대학원 교수',
    largeAvatar: '/avatars/masters-large/damodaran.webp',
    bio: '기업 가치평가(Valuation) 분야의 세계적 권위자로, 수십 년간 현금흐름할인법(DCF)과 내러티브-숫자 결합 분석을 강의하고 공개해 왔습니다. 모든 투자 이야기에는 반드시 합리적인 숫자와 확률이 뒷받침되어야 한다고 강조합니다.',
    philosophy: [
      '매출 성장률, 목표 영업이익률, 재투자 효율, 자본비용(WACC)으로 이어지는 현금흐름의 흐름을 정교하게 모델링합니다.',
      '기업의 성장 스토리(내러티브)가 실제 시장 규모와 경쟁 구조상 현실 가능한 숫자인지 끊임없이 교차 검증합니다.',
      '가치평가는 단 하나의 정답이 아니라 확률적 범위이므로, 현재 주가가 내포한 기대치를 객관적으로 읽어냅니다.',
    ],
    appliedRule: '이 종목의 현재 주가에 이미 반영된 성장 기대치와 마진 가정이 합리적인지 점검하며, 수익성과 재투자율 기반의 적정가치 대비 상승 여력을 가늠합니다.',
    representativeBook: '내러티브 앤 넘버스',
  },
  {
    slug: 'smith',
    nameKo: '테리 스미스',
    nameEn: 'Terry Smith',
    title: '단순명쾌한 고품질 장기투자의 대표주자',
    era: '1953~ · 펀드스미스 창립자',
    largeAvatar: '/avatars/masters-large/smith.webp',
    bio: '영국의 워런 버핏으로 불리는 펀드스미스의 창립자입니다. 복잡한 매매나 시장 예측을 철저히 배제하고, 좋은 기업을 사서 비싸게 사지 않고 그 이후에는 아무것도 하지 않는 단순하고 강력한 원칙으로 명성을 쌓았습니다.',
    philosophy: [
      '좋은 기업을 고릅니다: 높은 투하자본수익률(ROCE), 높은 현금 전환율, 반복적 매출 구조를 갖춘 기업만 담습니다.',
      '비싸게 사지 않습니다: 잉여현금흐름 수익률(FCF Yield)과 성장성을 감안해 과도한 프리미엄을 피합니다.',
      '아무것도 하지 않습니다: 잦은 교체매매 비용과 세금을 줄이고 기업의 장기 복리 효과가 쌓이도록 기다립니다.',
    ],
    appliedRule: '이 종목의 투하자본수익률, 영업이익의 현금 전환율, 매출총이익률 및 잉여현금흐름 수익률을 점검해 오랫동안 보유할 만한 우량 복리 기업인지 진단합니다.',
    representativeBook: '워런 버핏의 투자 습관(영국식 고품질 투자 원칙)',
  },
  {
    slug: 'oshaughnessy',
    nameKo: '제임스 오쇼너시',
    nameEn: 'James O\'Shaughnessy',
    title: '계량(퀀트) 가치·모멘텀 투자의 선구자',
    era: '1960~ · 오쇼너시 애셋 매니지먼트 창립자',
    largeAvatar: '/avatars/masters-large/oshaughnessy.webp',
    bio: '수십 년간의 미국 주식시장 데이터를 전수 분석해 감정적 편향을 배제한 계량 투자 전략을 대중화했습니다. 인간의 직관은 과거 데이터를 체계적으로 검증한 규칙 기반 전략을 장기적으로 이기기 어렵다고 역설했습니다.',
    philosophy: [
      '가치 지표(PER, PBR, PSR, EV/EBITDA)를 단일 지표가 아닌 복합 스코어로 묶어 오류 가능성을 낮춥니다.',
      '저평가 상태에 있으면서 주가 추세와 이익 모멘텀이 살아나기 시작하는 기업을 선호합니다.',
      '어떤 훌륭한 전략도 일시적으로 부진할 수 있으므로, 일관된 규칙과 철저한 분산으로 규율을 지킵니다.',
    ],
    appliedRule: '이 종목의 복합 밸류에이션 매력도와 최근 중장기 주가 모멘텀·수익성 추세를 정량적으로 결합하여, 데이터 기반의 객관적 점수를 산출합니다.',
    representativeBook: '월가의 퀀트투자',
  },
  {
    slug: 'browne',
    nameKo: '크리스토퍼 브라운',
    nameEn: 'Christopher Browne',
    title: '정통 안전마진·글로벌 저평가 가치투자자',
    era: '1946~2009 · 트위디 브라운 전 공동대표',
    largeAvatar: '/avatars/masters-large/browne.webp',
    bio: '벤자민 그레이엄의 투자 자문을 담당했던 유서 깊은 가치투자 운용사 트위디 브라운의 핵심 인물로 활약했습니다. 마치 할인 매장에서 물건을 고르듯, 내재가치보다 크게 할인된 건전한 기업을 체계적으로 사 모았습니다.',
    philosophy: [
      '장부가치(PBR)와 순유동자산 대비 저평가되어 하방 경직성이 확보된 기업을 우선적으로 살핍니다.',
      '대주주나 경영진이 자사주를 꾸준히 매수하거나 내부자 매수 신호가 포착되는지 중요하게 봅니다.',
      '과도한 부채를 피하고 미국 외 글로벌 시장까지 폭넓게 분산해 장기 안정성을 높입니다.',
    ],
    appliedRule: '이 종목의 자산가치 대비 할인 폭(안전마진), 부채비율 건전성, 이익 대비 주가 수준을 중심으로 보수적인 하방 방어력을 평가합니다.',
    representativeBook: '가치투자의 비밀',
  },
  {
    slug: 'cundill',
    nameKo: '피터 컨딜',
    nameEn: 'Peter Cundill',
    title: '극단적 안전마진과 순유동자산 투자의 거장',
    era: '1938~2011 · 컨딜 밸류 펀드 창립자',
    largeAvatar: '/avatars/masters-large/cundill.webp',
    bio: '캐나다 출신의 전설적 가치투자자로, 전 세계를 돌며 시장이 완전히 외면한 딥 밸류(Deep Value) 자산을 발굴했습니다. 인내와 철두철미한 기록 습관으로 위기 속 저평가 기회를 높은 수익으로 연결했습니다.',
    philosophy: [
      '벤자민 그레이엄의 순유동자산(NCAV) 개념처럼 실제 청산가치나 장부가치보다 싸게 거래되는 기업을 찾습니다.',
      '실적이 바닥을 다지거나 구조조정·매각 등 가치를 재평가시킬 촉매(Catalyst)가 있는지 확인합니다.',
      '위험 대비 보상 비율이 압도적으로 유리한 시점에만 진입하고, 목표 가치에 도달하면 미련 없이 차익을 실현합니다.',
    ],
    appliedRule: '이 종목의 순자산 대비 할인 정도와 재무 안전성을 살피며, 저평가 해소와 실적 회복으로 이어질 수 있는 여건이 마련되었는지를 점검합니다.',
    representativeBook: '가치투자에 거장이라 불린 사나이',
  },
  {
    slug: 'mauboussin',
    nameKo: '마이클 모부신',
    nameEn: 'Michael Mauboussin',
    title: '기대투자(Expectations Investing)의 이론가',
    era: '1964~ · 모건스탠리 카운터포인트 글로벌 리서치 총괄',
    largeAvatar: '/avatars/masters-large/mauboussin.webp',
    bio: '크레디트 스위스와 모건스탠리에서 활약하며 행동재무학, 자본 배분, 기업 경쟁우위 기간(CAP)을 깊이 연구해 온 대표적 투자 전략가입니다. 현재 주가에 숨겨진 시장의 기대치를 해부하는 독특한 시각으로 존경받습니다.',
    philosophy: [
      '주가를 먼저 예측하기보다 현재 주가가 어떤 매출 성장과 마진을 전제하고 있는지 거꾸로 역산합니다.',
      '회계상 이익(EPS)보다 실제 투하자본 대비 초과수익(ROIC - WACC)과 자본 배분의 질을 중시합니다.',
      '시장이 이미 높은 기대를 반영한 경우 좋은 실적에도 주가가 오르지 않을 수 있음을 경계합니다.',
    ],
    appliedRule: '이 종목의 현재 주가가 요구하는 성장 기대치가 현실적인지, 그리고 과거와 향후의 자본 배분 효율 및 ROIC 추세가 기대를 웃돌 수 있는지 진단합니다.',
    representativeBook: '기대투자',
  },
  {
    slug: 'bolton',
    nameKo: '앤서니 볼튼',
    nameEn: 'Anthony Bolton',
    title: '유럽 역발상·턴어라운드 투자의 전설',
    era: '1950~ · 전 피델리티 스페셜 시추에이션 펀드 매니저',
    largeAvatar: '/avatars/masters-large/bolton.webp',
    bio: '28년간 피델리티 스페셜 시추에이션 펀드를 운용하며 영국·유럽 투자 역사상 손꼽히는 장기 성과를 남겼습니다. 대중의 관심 밖에서 변화의 조짐을 보이는 회복주와 저평가 기업을 포착하는 데 탁월했습니다.',
    philosophy: [
      '시장 심리가 지나치게 부정적이고 밸류에이션이 역사적 하단에 근접한 회복(턴어라운드) 국면을 노립니다.',
      '강력한 시장 지위와 현금 창출력을 가진 기업이 일시적 어려움에 빠졌을 때를 기회로 삼습니다.',
      '펀더멘털 분석에 기술적 추세 확인을 보조적으로 결합해 매매 타이밍의 정밀도를 높입니다.',
    ],
    appliedRule: '이 종목의 실적 둔화·조정 국면이 일시적인지 구조적인지 구분하고, 중기 주가 추세의 안정화 여부와 밸류에이션 회복 여지를 함께 살핍니다.',
    representativeBook: '앤서니 볼튼의 거꾸로 투자법',
  },
  {
    slug: 'ackman',
    nameKo: '빌 애크먼',
    nameEn: 'Bill Ackman',
    title: '집중 가치투자·기업가치 제고 전략가',
    era: '1966~ · 퍼싱 스퀘어 캐피털 매니지먼트 대표',
    largeAvatar: '/avatars/masters-large/ackman.webp',
    bio: '소수의 초우량 기업에 집중 투자하여 경영 효율화, 비용 구조 개선, 자본 배분 최적화를 통해 내재가치를 끌어올리는 행동주의 가치투자자로 알려져 있습니다. 단순하고 예측 가능한 현금흐름 모델을 선호합니다.',
    philosophy: [
      '장기적으로 예측 가능한 강력한 현금흐름을 창출하는 소수의 우량 기업에 높은 확신을 가지고 집중합니다.',
      '진입 장벽이 높고 경기 변동에도 대체 불가능한 시장 지위를 보유한 사업 모델을 중시합니다.',
      '기업의 본질 가치가 시장에서 저평가될 때 자사주 매입이나 사업 재편 같은 가치 제고 촉매에 주목합니다.',
    ],
    appliedRule: '이 종목의 현금흐름 예측 가능성, 진입 장벽과 마진 개선 여지, 그리고 경영진의 주주환원 및 자본 효율화 움직임이 가치 재평가로 이어질지 분석합니다.',
    representativeBook: '퍼싱 스퀘어 연례 투자서한',
  },
  {
    slug: 'burry',
    nameKo: '마이클 버리',
    nameEn: 'Michael Burry',
    title: '딥 밸류·거시 리스크 역발상 분석가',
    era: '1971~ · 사이언 애셋 매니지먼트 창립자',
    largeAvatar: '/avatars/masters-large/burry.webp',
    bio: '의사 출신의 독학 투자자로, 2008년 글로벌 금융위기 직전 미국 서브프라임 모기지 부실을 정밀하게 포착해 세계적 명성을 얻었습니다. 대중의 합의와 거리를 두고 원천 데이터와 재무제표의 이면을 집요하게 파헤치는 스타일입니다.',
    philosophy: [
      '인기 내러티브보다 재무제표의 부채 구조, 현금흐름, 자산의 질을 직접 뜯어보며 숨겨진 위험을 먼저 찾습니다.',
      '과열된 밸류에이션과 레버리지의 위험을 경고하는 동시에, 극단적으로 소외된 딥 밸류 기업에서 기회를 포착합니다.',
      '잉여현금흐름 대비 기업가치(EV/EBITDA, FCF Yield)가 지나치게 높거나 낮은 비정상 구간에 민감하게 반응합니다.',
    ],
    appliedRule: '이 종목의 밸류에이션 과열 여부, 부채 및 현금흐름의 실질 건전성, 시장 컨센서스에 가려진 하방 리스크 요인을 냉정하게 점검합니다.',
    representativeBook: '사이언 캐피털 투자 서한 (빅 숏 모델)',
  },
  {
    slug: 'wood',
    nameKo: '캐시 우드',
    nameEn: 'Cathie Wood',
    title: '파괴적 혁신·장기 기술성장 투자자',
    era: '1955~ · 아크 인베스트(ARK Invest) 창립자 겸 CEO',
    largeAvatar: '/avatars/masters-large/wood.webp',
    bio: '인공지능, 로보틱스, 유전체학, 에너지 저장, 블록체인 등 다섯 가지 혁신 플랫폼이 산업 질서를 근본적으로 재편할 것이라 보는 성장투자자입니다. 단기 실적보다 5년 뒤의 기하급수적 시장 확장에 무게를 둡니다.',
    philosophy: [
      '비용 하락 곡선(라이트의 법칙)을 타며 대중화가 가속화되는 파괴적 혁신 기술의 선두 기업에 집중합니다.',
      '현재의 PER보다 5년 후 예상 매출 규모, 총주소가능시장(TAM), 네트워크 확장 속도를 핵심 기준으로 삼습니다.',
      '단기 변동성을 감수하되, 여러 혁신 기술이 융합하며 만들어낼 구조적 성장 잠재력에 장기 베팅합니다.',
    ],
    appliedRule: '이 종목의 매출 성장 가속도, 핵심 기술 및 혁신 생태계 내 선도 지위, 미래 시장 확장성을 바탕으로 장기 고성장 가능성을 평가합니다.',
    representativeBook: 'ARK Invest 빅 아이디어스(Big Ideas) 리포트',
  },
];

export const MASTER_PROFILES_BY_NAME: Record<string, MasterProfile> = {};

const ALIAS_MAP: Record<string, string[]> = {
  buffett: ['Warren Buffett', '워런 버핏'],
  munger: ['Charlie Munger', '찰리 멍거'],
  graham: ['Benjamin Graham', '벤자민 그레이엄'],
  lynch: ['Peter Lynch', '피터 린치'],
  fisher: ['Philip Fisher', '필립 피셔'],
  templeton: ['John Templeton', '존 템플턴'],
  dreman: ['David Dreman', '데이비드 드레먼'],
  neff: ['John Neff', '존 네프'],
  dorsey: ['Pat Dorsey', '팻 도시'],
  damodaran: ['Aswath Damodaran', '아스워드 다모다란'],
  smith: ['Terry Smith', '테리 스미스'],
  oshaughnessy: ["James O'Shaughnessy", '제임스 오쇼너시'],
  browne: ['Christopher Browne', '크리스토퍼 브라운'],
  cundill: ['Peter Cundill', '피터 컨딜'],
  mauboussin: ['Michael Mauboussin', '마이클 모부신'],
  bolton: ['Anthony Bolton', '앤서니 볼튼'],
  ackman: ['Bill Ackman', '빌 애크먼'],
  burry: ['Michael Burry', '마이클 버리'],
  wood: ['Cathie Wood', '캐시 우드'],
};

for (const profile of MASTER_PROFILE_LIST) {
  const aliases = ALIAS_MAP[profile.slug] || [profile.nameEn, profile.nameKo];
  for (const key of aliases) {
    MASTER_PROFILES_BY_NAME[key] = profile;
  }
}

export function getMasterProfile(analystName: string): MasterProfile | null {
  const key = (analystName || '').trim();
  return MASTER_PROFILES_BY_NAME[key] || null;
}

export function isMasterClickable(analystName: string): boolean {
  return getMasterProfile(analystName) !== null;
}

// newsletters.ts — 뉴스레터 발행본 데이터. 홈 최신호 배너 + 목록 + 본문 공용 소스.
// 작업 원본: reference data/뉴스레터/*_수정본_261128.docx (작가 원고 → 총괄 검수, decision log/뉴스레터_검수기록_261128.md)
// 이모지는 본문과 분리해 저장한다 — 화면에서 aria-hidden으로 그려 스크린리더가 이모지 이름을 읽지 않게.

export interface NewsletterSection {
  emoji?: string;
  heading: string;
  body: string;
}

export interface NewsletterArticle {
  title: string;
  emoji?: string;
  subtitle: string;
  intro: string;
  sections: NewsletterSection[];
  sourceLabel: string; // 원문 보도자료 기관 표기
  sourceUrl: string;
}

export interface Newsletter {
  id: string; // URL 경로용
  issueLabel: string; // 발행 주차
  title: string;
  titleEmoji?: string;
  preview: string;
  domainId: string;
  areaLabel: string; // 10대 분야 › 영역
  articles: NewsletterArticle[];
  closing: string;
  closingEmoji?: string;
  publisher: string;
  sources: string[];
}

export const NEWSLETTERS: Newsletter[] = [
  {
    id: '2026-11-w4',
    issueLabel: "2026년 11월 4째주",
    title: "돌봄의 빈틈, AI와 데이터로 어떻게 메울까요?",
    titleEmoji: "🤝",
    preview: "초고령사회 돌봄 공백에 대응하기 위한 정부의 「AI 돌봄기술 전주기 지원 전략」과 전국 229개 시군구 「지역사회 통합돌봄 실태조사」 결과를 알기 쉽게 정리했어요.",
    domainId: 'elderly-care',
    areaLabel: '가족 › 고령화',
    articles: [
      {
        title: "돌봄 인력 부족, AI가 집과 시설에서 거들 준비를 시작해요",
        emoji: "🤖",
        subtitle: "보건복지부와 과학기술정보통신부(이하 과기정통부)가 초고령사회 돌봄 공백에 대응할 「AI 돌봄기술 전주기 지원 전략」을 발표했어요.",
        intro: "고령 인구가 늘면서 돌봄 수요는 커지는데, 현장의 일손은 갈수록 부족해지고 있어요. 그동안 돌봄은 과학기술 도입에 대한 정책적 관심이 상대적으로 적었던 분야인데, 이번 전략은 그 흐름을 바꾸기 위해 마련됐어요. 인력 부족 위기에 대응하고 돌봄기술을 미래 성장동력으로 키우기 위해, 보건복지부와 과기정통부가 2026년 4월 16일 제7회 과학기술관계장관회의에서 「AI 돌봄기술 전주기 지원 전략」을 공동 발표했어요.",
        sections: [
      { emoji: "🏠", heading: "집에서는 24시간, 시설에서는 덜 고되게", body: "재가 돌봄에는 AI·사물인터넷(AIoT) 기기를 연동한 '스마트 홈'을 도입해 건강·안전·정서 지원과 24시간 상시 돌봄 환경을 구현할 계획이에요. 장기요양시설에는 '스마트 시설'을 들여 반복 기록 업무와 야간 점검을 AI가 돕고, 시설 데이터로 이용자 상태 변화에 미리 대응하도록 추진할 예정이에요." },
      { emoji: "🦾", heading: "3년 내 현장 적용부터 '피지컬 AI'까지", body: "연구개발이 현장에 닿도록 리빙랩 실증·사업화·제도 연계를 잇는 전주기 지원체계도 구축할 계획이에요. 단기적으로는 성숙도가 높은 AI·IoT 중심으로 3년 내 현장 적용이 가능한 기술 개발을 추진해요. 중장기적으로는 로봇공학(로보틱스)과 결합한 '피지컬 AI' 개발로 이동·돌봄 보조 같은 물리적 돌봄까지 넓혀 나갈 예정이에요." },
      { emoji: "📜", heading: "법·제도 정비와 현장 역량 강화도 함께", body: "복지부는 현장 문제 해결형 응용기술을, 과기정통부는 데이터 플랫폼 등 기반기술을 맡아 역할을 나누기로 했어요. 안심하고 기술을 쓰도록 법적 근거와 AI 윤리 가이드라인을 마련하고, 돌봄 종사자 전문인력 양성과 정보취약계층의 AI 활용 교육도 함께 추진할 계획이에요." },
        ],
        sourceLabel: '과학기술정보통신부·보건복지부',
        sourceUrl: 'https://www.msit.go.kr/bbs/view.do?sCode=user&mId=307&mPid=208&bbsSeqNo=94&nttSeqNo=3187170',
      },
      {
        title: "전국 229개 시군구 돌봄 지도, 데이터로 빈 곳을 찾았어요",
        emoji: "🗺️",
        subtitle: "보건복지부가 첫 「지역사회 통합돌봄 실태조사」로 전국 시군구별 돌봄 수요와 서비스 격차를 분석했어요.",
        intro: "살던 곳에서 돌봄을 이어받으려면 동네마다 무엇이 부족한지부터 정확히 알아야 해요. 보건복지부는 2026년 10월 13일, 처음으로 전국 229개 시군구의 돌봄 수요와 주요 16개 서비스 공급 수준·분포·접근성을 같은 기준으로 분석한 「지역사회 통합돌봄 실태조사」 결과를 발표했어요.",
        sections: [
      { emoji: "📊", heading: "서비스마다, 동네마다 뚜렷했던 공급 격차", body: "방문요양(96.9%)과 장애인활동지원(89.7%)은 공급 충족률이 높았지만, 단기보호(1.5%)와 재택의료센터(17.7%)는 낮게 나타났어요. 특히 방문진료(일반 25.5%·인구감소지역 10.7%)와 재택의료센터(20.6%·8.3%)는 인구감소지역의 접근성이 취약했어요. 229개 시군구 중 59곳이 '고수요·저공급' 유형이었고, 이 중 40곳(67.8%)이 인구감소지역이었어요. 다만 복지부는 충족률이 지금 서비스가 부족하다는 뜻이 아니라, 앞으로 재원을 먼저 투입할 곳을 가리키는 목표 지표라고 설명했어요." },
      { emoji: "📍", heading: "지역 여건에 맞춘 공급 기반 확충 계획", body: "이번 분석은 서비스 특성과 지역 여건을 함께 고려한 공급 기반 확충이 필요함을 보여줘요. 정부는 조사 결과를 통합돌봄 기본계획과 지방정부 지역계획에 반영할 계획이에요. 취약 지역에는 취약지 돌봄센터를 확충하고 지역특화서비스 예산 지원 단가를 높여 지역 간 격차를 완화해 나갈 예정이에요." },
        ],
        sourceLabel: '보건복지부',
        sourceUrl: 'https://www.mohw.go.kr/board.es?mid=a10503010100&bid=0027&act=view&list_no=1492210&tag=&nPage=1',
      },
    ],
    closing: "오늘 뉴스레터 어떠셨나요? 고령화·돌봄 분야의 기술과 데이터 흐름을 살피는 데 도움이 되셨길 바라요.",
    closingEmoji: "💌",
    publisher: "SafeLife-Atlas · 사회문제 세부구조 탐색 플랫폼 (개인 포트폴리오 프로젝트)",
    sources: ["기사 1 출처: 보건복지부·과학기술정보통신부, 「[보도참고] 위기를 기회로 바꾸는 새로운 해법, 복지부와 과기정통부 “AI 돌봄기술 전주기 지원” 본격 시동」, 2026.04.16 (공공누리 제1유형: 출처표시)", "기사 2 출처: 보건복지부, 「어디가 부족한 지 정밀하게 찾았다 데이터 기반 지역맞춤형 통합돌봄 본격 가동」, 2026.10.13 (공공누리 제1유형: 출처표시)"],
  },
];

export const getNewsletter = (id: string) => NEWSLETTERS.find((n) => n.id === id);
export const LATEST_NEWSLETTER: Newsletter | undefined = NEWSLETTERS[0];

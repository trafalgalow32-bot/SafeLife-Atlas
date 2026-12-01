// archiveExtras.ts — 자료실 게시글 상세의 '읽기 쉬운 층'(12-01, 시안: 통합돌봄 1건)
//
// '요약 먼저, 원문은 근거' 원칙의 상세 화면 확장: 핵심어 강조 요약 · 핵심 숫자 띠 · (선택) 개념 일러스트.
// 게시글 1개 = 보고서 1편이 되지 않도록 요약 2~3문장 + 숫자 3개로 제한한다(사용자 동의).
// 키 = 원문 URL(정규화). DB id는 Postgres를 새로 만들면 바뀌므로 쓰지 않는다.
// 숫자는 원문 문장 그대로만 쓴다. 단서가 필요한 숫자는 desc에 함께 적는다.
//
// 요약 강조 표기: [[…]] = 청록(갖춰진 것·대응), {{…}} = 주황(부족·격차)

export type FigureIcon = 'map' | 'alert' | 'clinic' | 'clock' | 'home' | 'cpu' | 'calendar' | 'layers' | 'robot' | 'users' | 'package' | 'money';

export interface KeyFigure {
  icon: FigureIcon;
  value: string;
  label: string;
  desc?: string;
  tone?: 'teal' | 'amber';
}

export interface ArchiveExtra {
  richSummary?: string;
  figures?: KeyFigure[];
  figuresSource?: string;
  image?: { src: string; alt: string; width: number; height: number };
}

export const ARCHIVE_EXTRAS: Record<string, ArchiveExtra> = {
  // 보건복지부 2026.10.13 「지역사회 통합돌봄 실태조사」 — 수치 대조: 보도자료 본문(12-01, 사용자 최종 검수 대상)
  'www.mohw.go.kr/board.es?mid=a10503010100&bid=0027&act=view&list_no=1492210&tag=&npage=1': {
    richSummary:
      '전국 [[229개 시군구]]의 노인·장애인 돌봄 수요와 [[16개 주요 서비스]]의 공급·접근성을 처음으로 함께 분석한 「지역사회 통합돌봄 실태조사」 결과다. 방문요양 같은 일상 돌봄은 기반이 비교적 갖춰졌지만, {{방문진료·재택의료 같은 방문형 보건의료}}는 공급이 낮고 특히 {{인구감소지역}}에서 격차가 컸다.',
    figures: [
      { icon: 'map', value: '229개', label: '시군구 전수 분석', desc: '노인·장애인 돌봄 수요와 16개 서비스의 공급·접근성을 같은 기준으로 비교', tone: 'teal' },
      { icon: 'alert', value: '59곳', label: '수요는 많고 공급은 적은 시군구', desc: '그중 40곳(67.8%)이 인구감소지역', tone: 'amber' },
      {
        icon: 'clinic',
        value: '10.7%',
        label: '인구감소지역 방문진료 충족률',
        desc: '일반지역 25.5%. 충족률은 현재 서비스 미흡이 아니라 재원을 집중할 우선순위를 뜻하는 지표',
        tone: 'amber',
      },
    ],
    figuresSource: '보건복지부 보도자료(2026.10.13) 본문 수치',
    image: {
      src: '/archive/integrated-care-survey.webp',
      alt: '지역 지도 위에 마을·병원·돌봄 인력이 점선으로 이어진 개념 일러스트',
      width: 908,
      height: 639,
    },
  },

  // ───── 1차 묶음(12-01) — 사용자 원문 검토 완료(12-01, 수정 없음) ─────

  // 5번 · 보건복지부 2026.10.6 「복지·돌봄 AI 대전환 로드맵」 — 대조: 보도자료 본문 게재본
  'www.mohw.go.kr/board.es?mid=a10503010100&bid=0027&act=view&list_no=1492156&tag=&npage=1': {
    richSummary:
      '국무회의에 보고된 [[복지·돌봄 AI 대전환 로드맵]]. 재가에는 AI가 24시간 상태를 살피는 [[스마트 홈]]을, 시설에는 반복 업무를 덜어 주는 [[스마트 시설]]을 도입하고, 복지 상담·신청과 행정 업무에도 AI를 활용한다. 배경에는 {{2043년 요양보호사 99만 명 부족}} 전망(KDI·한국은행)이 있다.',
    figures: [
      { icon: 'clock', value: '최대 6시간', label: '지금은 움직임이 없어야 위기 확인', desc: '스마트 홈에서는 AI가 생활·건강 정보를 종합해 이상징후를 조기에 감지', tone: 'amber' },
      { icon: 'home', value: '400가구·12개 시설', label: '2027년 모델 개발·실증', desc: '2028년부터 공공 돌봄 중심으로 확산', tone: 'teal' },
      { icon: 'cpu', value: '50% 이상', label: '복지행정 업무 AI 자동화(2028)', desc: '정형화된 업무를 줄이고 복지공무원은 상담·지원에 집중', tone: 'teal' },
    ],
    figuresSource: '보건복지부 보도자료(2026.10.6) 본문 수치',
    image: {
      src: '/archive/welfare-care-ai-roadmap.webp',
      alt: '센서와 스피커가 둘러싼 집 안 안락의자에 앉은 어르신과 연결된 건강 신호 개념 일러스트',
      width: 743,
      height: 522,
    },
  },

  // 2번 · 과기정통부·복지부 2026.4.16 「AI 돌봄기술 전주기 지원」 — 대조: 언론 보도(원문 미확보)
  'www.msit.go.kr/bbs/view.do?scode=user&mid=307&mpid=208&bbsseqno=94&nttseqno=3187170': {
    richSummary:
      '과기정통부와 복지부가 [[AI 돌봄기술 전주기 지원 전략]]을 내놨다. {{돌봄 인력 부족}}을 기술로 완화하려는 계획으로, 재가에는 AI·IoT로 건강과 활동을 살피는 [[스마트 홈]]을, 장기요양시설에는 기록·야간 순회를 돕는 [[스마트 시설]]을 도입하고, 리빙랩 실증을 거쳐 확산한다.',
    figures: [
      { icon: 'clock', value: '3년 내', label: '현장 적용 가능한 기술 먼저 개발', tone: 'teal' },
      { icon: 'calendar', value: '2027~2032', label: 'AI·IoT 먼저, 피지컬 AI·로봇은 그다음', desc: 'AI·IoT 기술 2027~2029년, 피지컬 AI·로보틱스 2028~2032년', tone: 'teal' },
      { icon: 'layers', value: '3대 전략', label: '혁신모델 · 기술개발·확산 · 법·제도·현장역량', tone: 'teal' },
    ],
    figuresSource: '과기정통부·복지부 보도참고(2026.4.16) 본문 수치',
    image: {
      src: '/archive/ai-care-tech-lifecycle.webp',
      alt: '센서가 달린 집에서 돌봄로봇과 돌봄 인력을 거쳐 시설로 이어지는 점선 길 개념 일러스트',
      width: 1000,
      height: 286,
    },
  },

  // 7번 · 국립재활원 2026.6.25 돌봄로봇 정책 심포지엄 — 대조: KDI 정책자료 요약·기사
  'www.mohw.go.kr/board.es?mid=a10503010100&bid=0027&act=view&list_no=1491011&tag=&npage=4': {
    richSummary:
      '국립재활원이 {{초고령사회 간병 부담}}을 줄이기 위한 [[돌봄로봇 정책 심포지엄]]을 열었다. 2023년부터 개발 중인 돌봄로봇의 연구 현황, 요양시설·재가 현장 적용 사례, 확산 정책을 논의하고, 돌봄로봇을 직접 써 볼 수 있는 [[스마트돌봄스페이스]]도 개방했다.',
    figures: [
      { icon: 'robot', value: '9개 분야', label: '2023년부터 돌봄로봇 연구개발', desc: '이동·목욕·배설·근력 보조·모니터링·이승·욕창 예방과 자세 변환·식사·의사소통', tone: 'teal' },
      { icon: 'users', value: '3개 세션', label: '연구 현황 · 현장 적용 사례 · 확산 정책', desc: '패널토의 포함', tone: 'teal' },
    ],
    figuresSource: '국립재활원 보도자료(2026.6.25) 본문',
    image: {
      src: '/archive/care-robot-symposium.webp',
      alt: '거실에서 안락의자에 앉은 어르신에게 손을 내미는 돌봄로봇 개념 일러스트',
      width: 827,
      height: 526,
    },
  },

  // ───── 2차 묶음(12-01) — 사용자 원문(공공누리) 대조 판정 반영(12-01)
  //   규칙: 기사·게재본은 위치 찾기용. 원문에서 확인되지 않는 내용(예: 기업 자부담 30%)은 싣지 않는다. ─────

  // 1번 · 과기정통부 게시 2026.6.19 AX-Sprint 229개 선정 — 대조: 국토부 게재 본문·기사
  'www.msit.go.kr/bbs/view.do?scode=user&mid=307&mpid=208&bbsseqno=94&nttseqno=3187454': {
    richSummary:
      '11개 부처가 함께하는 [[AI 응용제품 신속 상용화 지원사업(AX-Sprint)]] 선정 결과다. 229개 제품·서비스에 총 7,540억 원을 지원해 1~2년 안에 시장에 내놓는 것이 목표이며, 농·축·어업 {{일손난}}, 고위험 현장 안전과 함께 [[고령자 돌봄]] 같은 국민 체감형 분야가 포함됐다.',
    figures: [
      { icon: 'package', value: '229개', label: '선정된 AI 제품·서비스', desc: '246개 과제 모집에 1,604건 접수(평균 6.5대 1)', tone: 'teal' },
      // '기업 자부담 30%'는 원문에 없고 기사에만 있어 삭제(사용자 판정 12-01)
      { icon: 'money', value: '7,540억 원', label: '총 지원액(2026~2027)', tone: 'teal' },
      { icon: 'clock', value: '1~2년', label: '상용화 목표', tone: 'teal' },
    ],
    figuresSource: '관계부처 보도자료(2026.6.19) 본문 수치',
    image: {
      src: '/archive/ax-sprint-selection.webp',
      alt: '연구실 플라스크에서 나온 상자들이 농장·공장·집으로 달려가는 개념 일러스트',
      width: 915,
      height: 361,
    },
  },

  // 8번 · 보건복지부 2026.3.25 복지·돌봄 AX-Sprint 공모 — 대조: 기사
  'www.mohw.go.kr/board.es?mid=a10503010100&bid=0027&act=view&list_no=1489785&tag=&npage=5': {
    richSummary:
      '복지·돌봄 분야 [[AI 응용제품 신속 상용화 지원사업(AX-Sprint)]] 공모가 시작됐다. [[심리케어 AI]], 지역특화 복지서비스 안내 AI, [[AI 스마트홈 돌봄]], 스마트 사회복지시설, 에이지테크 고령친화사업 5개 영역을 골라, 현장에 빠르게 적용할 AI 제품을 지원한다.',
    figures: [
      { icon: 'money', value: '280억 원', label: '복지·돌봄 분야 총사업비', desc: '2026년 200억 원 · 2027년 80억 원', tone: 'teal' },
      { icon: 'layers', value: '5개 영역', label: '심리케어 · 복지 안내 · 스마트홈 · 스마트 시설 · 에이지테크', tone: 'teal' },
    ],
    figuresSource: '보건복지부 보도자료(2026.3.25) 본문 수치',
    image: {
      src: '/archive/care-ax-sprint-call.webp',
      alt: '하트, 안내 말풍선, 신호가 나오는 집, 복지시설, 보행보조기를 쓴 어르신 다섯 아이콘 개념 일러스트',
      width: 1000,
      height: 179,
    },
  },

  // 6번 · 보건복지부 2026.6.25 AI 복지·돌봄 혁신 추진단 5차 회의 — 대조: 게재본·KDI 요약
  'www.mohw.go.kr/board.es?mid=a10503010100&bid=0027&act=view&list_no=1491016&tag=&npage=3': {
    richSummary:
      '보건복지부가 [[AI 복지·돌봄 혁신 추진단]] 제5차 회의를 열어 돌봄혁신·복지행정·혁신기반 3개 분야의 과제와 이행계획을 점검했다. 돌봄혁신 분야에는 [[스마트 홈·스마트 시설]] 모델을 만들고 넓히는 방안이 담겼고, 혁신계획은 하반기 중 확정할 예정이다.',
    figures: [
      { icon: 'layers', value: '3개 분야', label: '돌봄혁신 · 복지행정 · 혁신기반', tone: 'teal' },
      { icon: 'users', value: '5차', label: '2025년 8월 출범 후 다섯 번째 회의', tone: 'teal' },
    ],
    figuresSource: '보건복지부 보도자료(2026.6.25) 본문 수치',
    image: {
      src: '/archive/welfare-care-ai-tf.webp',
      alt: '원탁에 둘러앉은 사람들에게서 세 갈래 길이 뻗어 나가는 개념 일러스트',
      width: 921,
      height: 639,
    },
  },

  // 3번 · 과학기술정보통신부 2026.4.16 제7회 과학기술관계장관회의 — 2번과 같은 안건(근거 칩 제외), 숫자 띠 없음. 대조: 원문 첨부(md)
  'www.msit.go.kr/bbs/view.do?scode=user&mid=307&mpid=208&bbsseqno=94&nttseqno=3187177': {
    richSummary:
      '제7회 과학기술관계장관회의에서 6개 안건을 논의했고, 그 첫 번째로 [[AI 돌봄기술 전주기 지원 전략]]을 심의·의결했다. 돌봄 분야는 그동안 과학기술 도입에 대한 정책적 관심이 {{상대적으로 저조}}했다고 보고, [[서비스 혁신모델 마련]] · [[기술 개발·실증·확산]] · [[법·제도 정비와 현장 역량 강화]]라는 3대 전략으로 방향을 바꾼다.',
    image: {
      src: '/archive/sci-tech-ministers-meeting.webp',
      alt: '회의 탁자 위 서류철 여섯 개 중 맨 앞 하나에서 집, 어르신, 신호, 로봇 팔이 피어오르는 개념 일러스트',
      width: 1000,
      height: 571,
    },
  },

  // 9번 · 보건복지부 2025.8.8 AI 복지·돌봄 혁신 TF 발족 — 선언형(근거 칩 제외). 대조: 원문 본문
  'www.mohw.go.kr/board.es?mid=a10503010100&bid=0027&act=view&list_no=1487161&tag=&npage=9': {
    richSummary:
      '보건복지부가 AI로 복지·돌봄을 근본적으로 혁신할 [[정책 로드맵]]을 세우려고 제1차관을 단장으로 한 추진단(TF)을 출범했다. 그동안 추진한 디지털 돌봄·AI 복지 사업의 성과와 {{한계}}를 분석하고, 바로 시행할 수 있는 단기 과제부터 중장기 국가 전략까지 마련한다.',
    figures: [
      { icon: 'users', value: '4개 작업반', label: '기획총괄반 · 복지행정·데이터혁신반 · 돌봄기술혁신반 · AI 혁신포럼반', tone: 'teal' },
    ],
    figuresSource: '보건복지부 보도자료(2025.8.8) 본문',
    image: {
      src: '/archive/ai-care-tf-launch.webp',
      alt: '네 무리의 사람들이 각자 출발해 깃발에서 한 길로 합쳐지고, 그 길이 하트가 달린 집으로 이어지는 개념 일러스트',
      width: 865,
      height: 620,
    },
  },
};

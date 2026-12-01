// newsletters.ts — 뉴스레터 발행본 데이터. 홈 최신호 배너 + 목록 + 본문 공용 소스.
// (12-01 개편) 자료실과 역할 분리: 자료실 = 자료 1건 요약, 뉴스레터 = 여러 건을 엮어 한 질문에 답하기(흐름 · 데이터 한 장 · 근거 지도 빈칸).
// 새 사실은 쓰지 않는다 — 문장·숫자는 검수 끝난 자료실 요약, 261128 뉴스레터 검수본(실태조사 수치), elderly_care.json 판정에서만 가져온다.
// 1호 이전 원고: reference data/뉴스레터/*_수정본_261128.docx, decision log/뉴스레터_검수기록_261128.md
// 이모지는 본문과 분리해 저장한다 — 화면에서 aria-hidden으로 그려 스크린리더가 이모지 이름을 읽지 않게.

export interface TimelineRow {
  date: string;
  title: string;
  note: string;
  url: string; // 원문 URL — 화면에서 자료실 게시글로 짝짓고, 짝이 없으면 원문으로 연결
  also?: { label: string; url: string };
}

export interface BarDatum {
  label: string;
  value: number;
}

export type EvidenceLevel = 'direct' | 'indirect' | 'none';

export interface GapTile {
  label: string;
  level: EvidenceLevel;
}

export interface Newsletter {
  id: string; // URL 경로용
  issueLabel: string; // 발행 주차
  title: string;
  titleEmoji?: string;
  preview: string;
  domainId: string;
  areaLabel: string; // 10대 분야 › 영역
  question: string;
  answer: string; // 분석자 해석
  timeline: { heading: string; rows: TimelineRow[] };
  chart: { heading: string; title: string; unit: string; bars: BarDatum[]; extra: string; caveat: string; source: string };
  gaps: {
    heading: string;
    asOf: string;
    causes: GapTile[];
    effects: GapTile[];
    hot: string;
    empty: string;
    caveat: string;
  };
  closing: string;
  closingEmoji?: string;
  publisher: string;
  sources: string[];
}

const MOHW = 'https://www.mohw.go.kr/board.es?mid=a10503010100&bid=0027&act=view&list_no=';
const MSIT = 'https://www.msit.go.kr/bbs/view.do?sCode=user&mId=307&mPid=208&bbsSeqNo=94&nttSeqNo=';

export const NEWSLETTERS: Newsletter[] = [
  {
    id: '2026-11-w4',
    issueLabel: '2026년 11월 4째주',
    title: '돌봄의 빈틈, AI와 데이터로 어떻게 메울까요?',
    titleEmoji: '🤝',
    preview: '2025년 8월부터 나온 돌봄 정책 자료를 한 흐름으로 엮고, 실태조사 데이터와 근거 지도로 아직 비어 있는 곳을 짚었어요.',
    domainId: 'elderly-care',
    areaLabel: '가족 › 고령화',
    question: '정부는 돌봄의 빈틈을 어디부터 메우고 있을까요?',
    answer:
      '2025년 8월부터 2026년 10월까지 나온 정책 자료를 세부문제 지도에 맞춰 보니, 고독사·응급 대응 같은 안전 살피기와 돌봄 일손 부족에 몰려 있었어요. 비용·재정과 돌봄의 질 쪽은 아직 자료가 비어 있어요.',
    timeline: {
      heading: '1년 남짓의 흐름',
      rows: [
        { date: '2025.8.8', title: 'AI 복지·돌봄 혁신 TF 발족', note: '제1차관이 단장을 맡고, 4개 작업반으로 정책 로드맵 준비를 시작', url: MOHW + '1487161&tag=&nPage=9' },
        { date: '2026.3.25', title: '복지·돌봄 AX-Sprint 공모', note: '5개 영역, 280억 원', url: MOHW + '1489785&tag=&nPage=5' },
        {
          date: '2026.4.16', title: 'AI 돌봄기술 전주기 지원 전략', note: '과학기술관계장관회의 1호 안건으로 의결, 스마트 홈·스마트 시설', url: MSIT + '3187170',
          also: { label: '장관회의 결과', url: MSIT + '3187177' },
        },
        { date: '2026.6.19', title: 'AX-Sprint 선정', note: '11개 부처 전체에서 229개 제품·서비스, 7,540억 원, 1~2년 안에 상용화 목표', url: MSIT + '3187454' },
        { date: '2026.6.25', title: '추진단 제5차 회의', note: '돌봄혁신·복지행정·혁신기반 3개 분야 점검', url: MOHW + '1491016&tag=&nPage=3' },
        { date: '2026.6.25', title: '국립재활원 돌봄로봇 심포지엄', note: '이동·목욕·배설 등 9개 분야 돌봄로봇 연구개발', url: MOHW + '1491011&tag=&nPage=4' },
        { date: '2026.10.6', title: '복지·돌봄 AI 대전환 로드맵', note: '국무회의 보고, 24시간 돌봄과 행정 자동화', url: MOHW + '1492156&tag=&nPage=1' },
        { date: '2026.10.13', title: '지역사회 통합돌봄 실태조사', note: '229개 시군구의 돌봄 수요와 서비스 격차 분석 → 아래 데이터 한 장', url: MOHW + '1492210&tag=&nPage=1' },
      ],
    },
    chart: {
      heading: '데이터 한 장',
      title: '서비스마다 다른 공급 충족률',
      unit: '%',
      bars: [
        { label: '방문요양', value: 96.9 },
        { label: '장애인활동지원', value: 89.7 },
        { label: '재택의료센터', value: 17.7 },
        { label: '단기보호', value: 1.5 },
      ],
      extra: '돌봄 수요는 높은데 공급이 낮은 시군구 59곳 가운데 40곳(67.8%)이 인구감소지역이었어요.',
      caveat: '충족률은 지금 서비스가 부족하다는 뜻이 아니라, 앞으로 재원을 먼저 넣을 곳을 가리키는 목표 지표예요(보건복지부 설명).',
      source: '보건복지부, 지역사회 통합돌봄 실태조사 결과(2026.10.13)',
    },
    gaps: {
      heading: '근거 지도로 본 빈칸',
      asOf: '2026-11-27',
      causes: [
        { label: '노인인구 급증', level: 'none' },
        { label: '독거노인·사회적 고립', level: 'direct' },
        { label: '치매·만성질환 증가', level: 'none' },
        { label: '돌봄인력 부족', level: 'direct' },
        { label: '시설 수용 한계', level: 'indirect' },
        { label: '가족 돌봄여력 감소', level: 'none' },
        { label: '장기요양보험 재정 압박', level: 'none' },
        { label: '수가·인센티브 구조', level: 'none' },
        { label: '지역 돌봄 사각지대', level: 'direct' },
      ],
      effects: [
        { label: '고독사', level: 'direct' },
        { label: '응급 대응 지연', level: 'direct' },
        { label: '삶의 질·정서 저하', level: 'none' },
        { label: '학대 사각지대', level: 'none' },
        { label: '종사자 소진·이직', level: 'none' },
        { label: '가족 번아웃·경력단절', level: 'direct' },
        { label: '돌봄 품질 편차', level: 'none' },
        { label: '의료·요양비 증가', level: 'none' },
        { label: '사회적 비용 증가', level: 'none' },
        { label: '세대 간 부담', level: 'none' },
      ],
      hot: '돌봄인력 부족(5건) · 고독사(5건) · 응급 대응 지연(4건)',
      empty: '장기요양보험 재정 압박 · 수가·인센티브 구조 · 의료·요양비 증가 · 사회적 비용 증가 · 세대 간 부담 · 돌봄 품질 편차 · 학대 사각지대 · 종사자 소진·이직 등',
      caveat: '보도자료 7건(근거 원문)을 살펴본 결과예요. 정부가 이 문제들을 다루지 않는다는 뜻은 아니에요.',
    },
    closing: '오늘 뉴스레터 어떠셨나요? 흐름에서 궁금한 자료는 자료실에서, 빈칸은 사회문제 탐색에서 직접 살펴보세요.',
    closingEmoji: '💌',
    publisher: 'SafeLife-Atlas · 사회문제 세부구조 탐색 플랫폼 (개인 포트폴리오 프로젝트)',
    sources: [
      '흐름: 보건복지부·과학기술정보통신부 보도자료 9건(2025.8.8~2026.10.13, 공공누리 제1유형: 출처표시) — 각 원문은 자료실 게시글에서 볼 수 있어요.',
      '데이터 한 장: 보건복지부, 「어디가 부족한 지 정밀하게 찾았다 데이터 기반 지역맞춤형 통합돌봄 본격 가동」, 2026.10.13 (공공누리 제1유형: 출처표시)',
      '근거 지도: SafeLife-Atlas 고령화·돌봄 세부문제 판정(2026-11-27 기준). 흐름 엮기와 한 줄 답은 운영자의 해석이에요.',
    ],
  },
];

export const getNewsletter = (id: string) => NEWSLETTERS.find((n) => n.id === id);
export const LATEST_NEWSLETTER: Newsletter | undefined = NEWSLETTERS[0];

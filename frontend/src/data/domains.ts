// domains.ts — 도메인(사회문제) 메타데이터. 홈 카드 + 상세 정의 블록 공용 소스.

export type DomainStatus = 'live' | 'soon' | 'candidate';

export interface DomainMetric {
  label: string;
  value: string;
}

// 세부문제 묶음(원본 KISTEP 문제트리의 분류 방식). 그래프·목록 뷰의 배치 단위.
export interface NodeGroup {
  side: 'CAUSE' | 'IMPACT';
  label: string;
  ids: string[];
}

export interface DomainMeta {
  id: string;
  name: string;
  category?: string;
  status: DomainStatus;
  shortDef: string;
  definition: string;
  nodeSummary?: string;
  metrics?: DomainMetric[];
  sourceNote?: string;
  judgmentNote?: string; // 노드 판정 근거 안내(근거 칩 도메인)
  estimateWarning?: string; // 상단 경고 배너(파일럿: 분석자 추정값)
  badge?: string; // 상세 상단 영역 전환 단추 꼬리표(대표·파일럿)
  groups?: NodeGroup[]; // 있으면 그래프를 묶음 배치 + 연결선 토글로 그린다
  headline?: string; // 탐색기 맨 위 '이 그래프가 말하는 것' 한 줄(결론 먼저)
  headlineNote?: string; // 결론 한 줄의 기준·단서
  // 이 문제가 속한 공식 43개 영역과 그 정의(「제3차 종합계획」 별첨4 원문 그대로).
  // 국가 저작물(과기정통부장관 명의 안건)이라 저작권법 제24조의2 ①로 자유이용 — 출처 표기와 함께 인용(2026-12-02).
  // definition/shortDef는 본 플랫폼이 직접 쓴 문제 범위이고, 공식 정의와 구분해 보여준다.
  officialDef?: { area: string; text: string };
}

export const DOMAINS: DomainMeta[] = [
  {
    id: 'elderly-care',
    name: '고령화·돌봄',
    category: '가족',
    status: 'live',
    shortDef: '돌봄이 필요한 노인은 빠르게 늘지만 돌볼 사람과 시설이 따라가지 못하는 돌봄 공백 문제.',
    definition:
      '초고령사회 진입으로 돌봄 수요는 급증하는 반면, 돌봄 인력·시설·가족의 돌봄 여력은 이를 따라가지 못해 생기는 돌봄 공백(수요 ≫ 공급). 독거·고립, 치매·만성질환, 인력 부족, 지역 사각지대 등 여러 원인이 고독사·응급 대응 지연·가족 부담 같은 영향으로 이어지는 복합 구조를 가진다.',
    officialDef: {
      area: '고령화',
      text: '인구학적으로 출산율과 사망률이 동시에 낮아지면서 고연령층이 인구에서 차지하는 비중이 상대적으로 높아지는 현상으로 설명되며, 이와 함께 인구가 감소하는 현상도 수반됨',
    },
    nodeSummary: '19개 세부문제 · 24개 인과관계',
    badge: '대표',
    metrics: [
      { label: '65세 이상 인구 비율', value: '20.7%' },
      { label: '요양보호사 부족 전망(2028)', value: '11.7만 명' },
      { label: '고독사 사망자(2024)', value: '3,924명' },
    ],
    sourceNote: '출처: 국가데이터처 2025 인구주택총조사, 건강보험연구원 요양보호사 수급전망(전망치), 보건복지부 2024 고독사 실태조사',
    // headline(결론 한 줄)은 12-01 제거 — 딱딱하고, 바로 아래 안내·범례와 겹침(사용자). 묶음 제목의 '근거 n/m'이 같은 정보를 전달.
    groups: [
      { side: 'CAUSE', label: '수요 폭증', ids: ['C01', 'C02', 'C03'] },
      { side: 'CAUSE', label: '공급 부족', ids: ['C04', 'C05', 'C06'] },
      { side: 'CAUSE', label: '제도·재정', ids: ['C07', 'C08', 'C09'] },
      { side: 'IMPACT', label: '당사자', ids: ['E01', 'E02', 'E03', 'E04'] },
      { side: 'IMPACT', label: '제공자', ids: ['E05', 'E06', 'E07'] },
      { side: 'IMPACT', label: '사회·재정', ids: ['E08', 'E09', 'E10'] },
    ],
    judgmentNote:
      '세부문제 판정은 2025~26 과학기술정보통신부·보건복지부 보도자료(공공누리 제1유형) 모니터링 근거로 자동 계산됩니다. 직접 근거가 있으면 "직접 근거", 간접 근거만 있으면 "간접 근거", 찾지 못했으면 "근거 미발견"이며, 근거 미발견은 기술 개입이 없다는 뜻이 아닙니다.',
  },
  {
    id: 'voice-phishing',
    name: '보이스피싱',
    category: '생활안전',
    status: 'live',
    shortDef: '전화·메시지로 피해자를 속여 금전과 개인정보를 가로채는 사기 범죄.',
    definition:
      '수사기관·금융기관 등을 사칭해 전화나 메시지로 피해자를 속이고, 자금 이체나 개인정보 제공을 유도해 금전적 피해를 입히는 전기통신금융사기. 사회공학적 기법과 통신·금융 인프라의 허점을 함께 악용한다는 점에서, 단일 원인이 아니라 여러 원인과 영향이 얽힌 복합 구조를 가진다.',
    officialDef: { area: '보이스 피싱', text: '스마트폰의 대중화로 인해 통신과 금융을 매개로 한 사기 범죄' },
    nodeSummary: '22개 세부문제 · 22개 인과관계',
    badge: '파일럿',
    estimateWarning: '이 영역(파일럿)의 세부문제 점수·사분면은 근거 자료로 검증되지 않은 분석자 추정값입니다.',
    metrics: [
      { label: '대책 후 10개월 발생 건수', value: '12,554건 (−39.9%)' },
      { label: '대책 후 10개월 피해액', value: '6,324억 원 (−43.2%)' },
      { label: '전년 동기 대비 감소', value: '10개월 연속' },
    ],
    sourceNote: '기준: 2025.10~2026.7, 전년 동기 대비 · 출처: 관계부처 합동 「보이스피싱 근절 종합대책 1년」 보도자료(2026.9.2, 공공누리 제1유형)',
    judgmentNote:
      '파일럿 도메인: 세부문제의 시급성·과기 기대 점수와 사분면은 분석자가 추정한 값으로, 근거 자료로 검증되지 않았습니다. 근거 기반 판정은 대표 영역(고령화·돌봄)에 적용되어 있으며, 보이스피싱도 근거를 모으면 같은 방식으로 전환할 예정입니다.',
  },
  {
    id: 'cyber-crime',
    name: '사이버범죄',
    category: '생활안전',
    status: 'soon',
    shortDef: '해킹·악성코드·온라인 사기 등 정보통신망을 악용한 범죄.',
    definition:
      '정보통신망을 범행의 수단이나 대상으로 삼는 범죄. 해킹·악성프로그램처럼 시스템을 직접 노리는 범죄부터 사이버사기·개인정보 침해처럼 망을 이용하는 범죄까지 범위가 넓고, 얼굴을 마주하지 않는 익명 공간이라는 특성 때문에 원인과 피해가 여러 갈래로 얽혀 있다.',
    officialDef: {
      area: '사이버범죄',
      text: '컴퓨터범죄를 포함하여 사이버공간에서 행해지는 모든 범죄 혹은 사이버 공간을 범행의 수단, 대상 혹은 무대로 삼는 범죄',
    },
    nodeSummary: '17개 세부문제 · 16개 인과관계',
    metrics: [
      { label: '연간 발생 건수', value: '217,807건' },
      { label: '사이버사기 비중', value: '64.8%' },
      { label: '랜섬웨어 증가율', value: '+141.7%' },
    ],
    sourceNote: '기준: 2021년 · 출처: 경찰청 「사이버범죄 트렌드」, KISTEP 문제개요서(권헌영) — 빅카인즈 최신성 보강',
  },
  {
    id: 'single-household',
    name: '1인가구 안전',
    category: '가족',
    status: 'soon',
    shortDef: '홀로 사는 가구의 고독사와 생활 안전 사각지대 문제.',
    definition:
      '혼자 생활하는 가구가 겪는 고독사, 응급상황 대응 공백, 생활 안전 사각지대 등 사회적 고립과 안전 문제.',
    officialDef: { area: '1인가구 소외', text: '1인가구의 급증으로 사회적 관계 약화 및 고립으로 인한 소외 현상' },
  },
  {
    id: 'power-supply',
    name: '전력수급',
    category: '에너지',
    status: 'candidate',
    shortDef: 'AI 데이터센터 증설·에너지 전환기의 전력 수급 불안정.',
    definition:
      'AI 데이터센터 증설과 에너지 전환이 맞물리며 발생하는 전력 수요 급증, 수급 불안정, 전력망 부담 문제.',
    officialDef: { area: '전력 수급', text: '가정 및 산업시설의 전기 에너지 수요·공급 불균형으로 인해 전력 수급 안전성이 위협받는 문제' },
  },
  {
    id: 'jeonse-fraud',
    name: '전세사기',
    category: '기타',
    status: 'candidate',
    shortDef: '임차보증금을 노린 기망·구조적 사기로 세입자가 보증금을 잃는 피해.',
    definition:
      '전세보증금을 반환할 의사·능력 없이 계약하거나, 깡통전세·명의신탁·대항력 공백 등 제도적 허점을 악용해 임차인의 보증금을 가로채는 사기. 공식 10대 분야 43개 영역에는 미편입(기타)이나, 등기·거래 데이터 기반 위험탐지 등 과학기술 개입 여지가 있어 커버 대상.',
    sourceNote: '기타(오프-프레임워크) · 공식 R&D 미편입 — 커버 도메인',
  },
];

export function getDomain(id: string): DomainMeta | undefined {
  return DOMAINS.find((d) => d.id === id);
}

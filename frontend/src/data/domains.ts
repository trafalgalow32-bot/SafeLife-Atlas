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
    nodeSummary: '19개 세부문제 · 24개 인과관계',
    badge: '대표',
    metrics: [
      { label: '65세 이상 인구 비율', value: '20.7%' },
      { label: '요양보호사 부족 전망(2028)', value: '11.7만 명' },
      { label: '고독사 사망자(2024)', value: '3,924명' },
    ],
    sourceNote: '출처: 국가데이터처 2025 인구주택총조사, 건강보험연구원 요양보호사 수급전망(전망치), 보건복지부 2024 고독사 실태조사',
    // 문구는 초안(12-01) — 사용자 최종 확정 대상. 근거 미발견 ≠ 기술 개입 없음 원칙 유지.
    headline:
      '기술 대응 근거는 돌봄 공급(인력·시설)과 당사자 안전(고독사·응급 대응)에 모여 있고, 재정·사회적 비용 쪽에서는 아직 근거를 찾지 못했습니다.',
    headlineNote: '2026.11 기준 · 부처 보도자료 7건 · 근거 미발견은 기술 개입이 없다는 뜻이 아닙니다',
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
      '정보통신망을 이용하거나 정보통신망 자체를 대상으로 삼는 범죄의 총칭. 경찰청 분류상 정보통신망 침해범죄(해킹·DDoS·악성프로그램)·이용범죄(사이버사기·사이버금융범죄·개인정보 침해)·불법콘텐츠 범죄로 나뉘며, 익명성·비대면성·시공간 무제약이라는 사이버공간의 구조적 특성과 얽힌 복합 구조를 가진다.',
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
  },
  {
    id: 'power-supply',
    name: '전력수급',
    category: '에너지',
    status: 'candidate',
    shortDef: 'AI 데이터센터 증설·에너지 전환기의 전력 수급 불안정.',
    definition:
      'AI 데이터센터 증설과 에너지 전환이 맞물리며 발생하는 전력 수요 급증, 수급 불안정, 전력망 부담 문제.',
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

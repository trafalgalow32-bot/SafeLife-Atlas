// taxonomy.ts — 자료실 분류 체계 (백엔드 app/taxonomy.py와 동일하게 유지)
// 10대 분야 › 43개 영역은 (KISTEP) 사회문제해결플랫폼 필터 표기 그대로(2026-11-27 확인).
// 자료 유형은 원본 일괄등록 양식의 '세부구분1'(말머리)을 이름만 바꿔 계승.

export const KINDS = ['정책', '자료', '행사', '학습'] as const;

export const FIELD_AREAS: Record<string, string[]> = {
  가족: ['1인가구 소외', '가정폭력', '고령화', '저출산(저출생)'],
  건강: ['만성질환', '정신질환·지적장애', '중독', '퇴행성 뇌/신경 질환', '희귀난치성 질환'],
  교육: ['교육격차', '학교폭력'],
  문화여가: ['문화·여가공간 미비', '문화소외'],
  사회통합: ['디지털 격차', '사회 양극화 및 갈등', '의료격차', '일자리 부족', '취약계층 생활불편'],
  생활안전: ['가정 안전사고', '먹거리 안전', '보이스 피싱', '사생활 침해', '사이버 범죄', '성범죄'],
  에너지: ['에너지 빈곤', '전력수급'],
  재난재해: ['감염병', '기상재해', '방사능 오염', '소방안전', '지진', '화학 사고'],
  주거교통: ['교통안전', '교통혼잡', '불량/노후 주택'],
  환경: ['미세먼지', '미세플라스틱', '산업폐기물', '생활 소음', '생활 폐기물', '수질 오염', '실내 공기오염', '환경 호르몬'],
  기타: ['복합'],
};

export const FIELDS = Object.keys(FIELD_AREAS);

export function areasFor(field: string): string[] {
  const base = FIELD_AREAS[field] ?? [];
  return field === '기타' ? base : [...base, '기타'];
}

export const LICENSES = ['제1유형', '제2유형', '제3유형', '제4유형'];

// 영역 → 본 플랫폼 탐색기 도메인. 자료의 근거 노드ID를 해당 탐색기 노드로 연결한다.
export const AREA_DOMAIN: Record<string, string> = {
  고령화: 'elderly-care',
  '보이스 피싱': 'voice-phishing',
};

// "C04, E01, (C05)" → [{id:'C04', indirect:false}, …]. 괄호 = 간접.
export function parseNodeIds(raw?: string | null): { id: string; indirect: boolean }[] {
  if (!raw) return [];
  return raw
    .split(/[,\s]+/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => {
      const indirect = t.startsWith('(') && t.endsWith(')');
      return { id: t.replace(/[()]/g, ''), indirect };
    })
    .filter((n) => n.id.length > 0);
}

export function splitTags(raw?: string | null): string[] {
  if (!raw) return [];
  return raw.split(',').map((t) => t.trim()).filter(Boolean);
}

// graph.ts (타입 정의)

// frontend/src/types/graph.ts

export interface ReferenceChip {
  source_type: string;
  title: string;
  // 근거 칩(evidence_chips 도메인) 확장 필드
  org?: string;
  date?: string;
  url?: string;
  license?: string;
  directness?: 'direct' | 'indirect';
  category?: string | null;
}

export type Intervention = 'DIRECT' | 'INDIRECT' | 'NO_EVIDENCE';

export interface ProblemNodeData {
  id: string;
  label: string;
  node_type: 'CAUSE' | 'IMPACT';
  // 분석자 점수(score 도메인). 근거 칩 도메인에선 없음.
  urgency_score?: number | null;
  tech_expectation_score?: number | null;
  quadrant?: string | null;
  // 근거 칩 판정(evidence_chips 도메인). 서버가 칩에서 계산.
  intervention?: Intervention | null;
  description: string;
  reference_chips: ReferenceChip[];
  
  // 2026-HYBRID 최신 데이터 매핑을 위한 확장 필드 (Optional)
  trend_keyword?: string;
  trend_weight?: number;
}

export interface ProblemEdgeData {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface DomainGraphResponse {
  domain_id: string;
  domain_name: string;
  total_nodes: number;
  data_source_version?: string;
  judgment_basis?: 'score' | 'evidence_chips';
  monitoring_note?: string | null;
  nodes: ProblemNodeData[];
  edges: ProblemEdgeData[];
}

// 근거 판정 표시 공통 정의 (노드·드로어·목록·패널에서 공유)
export const INTERVENTION_META: Record<Intervention, { label: string; short: string; color: string; border: string; bg: string; dashed?: boolean }> = {
  DIRECT: { label: '직접 근거 있음', short: '직접 근거', color: '#15803d', border: '#22c55e', bg: '#f0fdf4' },
  INDIRECT: { label: '간접 근거만 있음', short: '간접 근거', color: '#b45309', border: '#f59e0b', bg: '#fffbeb' },
  NO_EVIDENCE: { label: '근거 미발견', short: '근거 미발견', color: '#475569', border: '#94a3b8', bg: '#f8fafc', dashed: true },
};

export function chipCounts(node: ProblemNodeData): { direct: number; indirect: number } {
  const chips = node.reference_chips ?? [];
  return {
    direct: chips.filter((c) => c.directness === 'direct').length,
    indirect: chips.filter((c) => c.directness === 'indirect').length,
  };
}

// 근거(직접·간접)가 하나라도 있는 세부문제인가 — 연결선 토글의 기준
export function hasEvidence(node?: ProblemNodeData): boolean {
  return !!node?.intervention && node.intervention !== 'NO_EVIDENCE';
}

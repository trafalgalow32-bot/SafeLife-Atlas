// analytics.ts

export interface RankedNode {
  id: string;
  label: string;
  score: number;
}

export interface GapNode {
  id: string;
  label: string;
  urgency_score: number;
  tech_expectation_score: number;
  gap: number;
  trend_keyword?: string;
  trend_weight?: number;
}

export interface QuadrantSummary {
  count: number;
  node_ids: string[];
}

export interface EvidenceNode {
  id: string;
  label: string;
  node_type: 'CAUSE' | 'IMPACT';
  direct_count: number;
  indirect_count: number;
  intervention: 'DIRECT' | 'INDIRECT' | 'NO_EVIDENCE';
}

export interface DomainAnalyticsResponse {
  domain_id: string;
  total_nodes: number;
  cause_count: number;
  impact_count: number;
  judgment_basis?: 'score' | 'evidence_chips';
  // score 도메인
  avg_urgency?: number | null;
  avg_tech_expectation?: number | null;
  quadrant_distribution: Record<string, QuadrantSummary>;
  top_urgency_nodes: RankedNode[];
  top_tech_nodes: RankedNode[];
  priority_gap_nodes: GapNode[];
  // evidence_chips 도메인
  evidence_nodes?: EvidenceNode[];
  evidence_source_count?: number | null;
  monitoring_note?: string | null;
}
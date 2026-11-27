# analytics.py

from typing import List, Dict, Optional
from pydantic import BaseModel


class RankedNode(BaseModel):
    id: str
    label: str
    score: float


class GapNode(BaseModel):
    id: str
    label: str
    urgency_score: float
    tech_expectation_score: float
    gap: float
    trend_keyword: Optional[str] = None
    trend_weight: Optional[float] = None


class QuadrantSummary(BaseModel):
    count: int
    node_ids: List[str]


class EvidenceNode(BaseModel):
    """근거 칩 도메인의 노드별 근거 집계."""
    id: str
    label: str
    node_type: str
    direct_count: int
    indirect_count: int
    intervention: str  # DIRECT / INDIRECT / NO_EVIDENCE


class DomainAnalyticsResponse(BaseModel):
    domain_id: str
    total_nodes: int
    cause_count: int
    impact_count: int
    judgment_basis: str = "score"
    # score 도메인 전용 (분석자 점수 기반)
    avg_urgency: Optional[float] = None
    avg_tech_expectation: Optional[float] = None
    quadrant_distribution: Dict[str, QuadrantSummary] = {}
    top_urgency_nodes: List[RankedNode] = []
    top_tech_nodes: List[RankedNode] = []
    priority_gap_nodes: List[GapNode] = []
    # evidence_chips 도메인 전용 (모니터링 근거 기반)
    evidence_nodes: List[EvidenceNode] = []
    evidence_source_count: Optional[int] = None
    monitoring_note: Optional[str] = None
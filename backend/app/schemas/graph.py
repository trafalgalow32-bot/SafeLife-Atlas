# graph.py

from enum import Enum
from typing import List, Optional
from pydantic import BaseModel, Field

class NodeType(str, Enum):
    CAUSE = "CAUSE"      # 발생 원인
    IMPACT = "IMPACT"    # 파급 영향

class QuadrantType(str, Enum):
    TECH_DRIVEN = "TECH_DRIVEN"      # 과학기술 집중 해결 영역
    POLICY_DRIVEN = "POLICY_DRIVEN"  # 제도 및 사회적 대응 영역
    BALANCED = "BALANCED"            # 복합 대응 영역
    LONG_TERM = "LONG_TERM"          # 장기 과제 영역

class ReferenceChip(BaseModel):
    title: str = Field(..., description="성과/브리프 제목")
    source_type: str = Field(..., description="우수성과30선 / 동향브리프 / 지역의제 / 부처 보도자료")
    link_or_meta: Optional[str] = None
    # 근거 칩(evidence_chips 도메인) 확장 필드 — 모니터링 원문 추적용
    org: Optional[str] = Field(None, description="발행 기관")
    date: Optional[str] = Field(None, description="발행일 YYYY-MM-DD")
    url: Optional[str] = Field(None, description="원문 URL")
    license: Optional[str] = Field(None, description="공공누리 유형")
    directness: Optional[str] = Field(None, description="direct(직접) / indirect(간접)")
    category: Optional[str] = Field(None, description="자료 유형 말머리(정책·사업 등)")

class ProblemNode(BaseModel):
    id: str = Field(..., description="노드 고유 ID (C01, E01 등)")
    label: str = Field(..., description="세부문제명")
    node_type: NodeType
    # 분석자 점수(score 도메인, 예: 보이스피싱 파일럿). 근거 칩 도메인에선 생략.
    urgency_score: Optional[float] = Field(None, description="시급성 점수 (100점 만점)")
    tech_expectation_score: Optional[float] = Field(None, description="과기해결 기대 점수 (100점 만점)")
    quadrant: Optional[QuadrantType] = None
    # 근거 칩 판정(evidence_chips 도메인): DIRECT / INDIRECT / NO_EVIDENCE — 칩에서 서버가 계산
    intervention: Optional[str] = None
    description: str = Field(..., description="세부문제 정의 및 상세 설명")
    reference_chips: List[ReferenceChip] = Field(default_factory=list)
    trend_keyword: Optional[str] = None
    trend_weight: Optional[float] = None

class ProblemEdge(BaseModel):
    source: str = Field(..., description="원인 노드 ID")
    target: str = Field(..., description="영향 노드 ID")
    relation_desc: Optional[str] = "야기함/영향을 미침"

class DomainGraphResponse(BaseModel):
    domain_id: str
    domain_name: str
    total_nodes: int
    data_source_version: Optional[str] = None
    judgment_basis: Optional[str] = Field(None, description="score(분석자 점수) / evidence_chips(근거 칩)")
    monitoring_note: Optional[str] = None
    nodes: List[ProblemNode]
    edges: List[ProblemEdge]
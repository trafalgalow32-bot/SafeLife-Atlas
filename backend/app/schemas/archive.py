# archive.py — 자료실(공공자료 목록) 스키마

from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field


class _ArchiveExtra(BaseModel):
    """2026-11-27 확장 필드 — 원본 일괄등록 양식 계승(유형·영역·키워드·해시태그) + 본 플랫폼 고유(요약·노드ID)."""
    kind: Optional[str] = Field(None, description="자료 유형 (정책·자료·행사·학습)")
    area: Optional[str] = Field(None, description="43개 영역 또는 '기타'")
    sub_keywords: Optional[str] = Field(None, description="하위 사회문제 키워드 (쉼표 구분)")
    hashtags: Optional[str] = Field(None, description="일반 해시태그 (쉼표 구분)")
    summary: Optional[str] = Field(None, description="2~3줄 요약")
    node_ids: Optional[str] = Field(None, description="근거 노드 ID (괄호 = 간접)")


class ArchiveItem(_ArchiveExtra):
    model_config = ConfigDict(from_attributes=True)
    id: Optional[int] = Field(None, description="자료 ID (상세 경로용)")
    title: str = Field(..., description="자료 제목")
    field: str = Field(..., description="10대 분야")
    license: str = Field(..., description="공공누리 유형")
    org: str = Field(..., description="발행기관")
    date: str = Field(..., description="발행 시점")
    url: Optional[str] = Field(None, description="원문 URL")


class ArchiveListResponse(BaseModel):
    items: List[ArchiveItem]


# --- 관리자 스키마 ---

class ArchiveAdminItem(ArchiveItem):
    """관리자 응답용 — 공개 ArchiveItem + status."""
    id: int
    status: str


class ArchiveCreate(_ArchiveExtra):
    title: str
    field: str
    license: str
    org: str
    date: str
    url: Optional[str] = None
    status: str = "draft"  # 신규는 기본 draft → 검토 후 published 전환


class ArchiveUpdate(_ArchiveExtra):
    title: Optional[str] = None
    field: Optional[str] = None
    license: Optional[str] = None
    org: Optional[str] = None
    date: Optional[str] = None
    url: Optional[str] = None
    status: Optional[str] = None


class BulkRowError(BaseModel):
    row: int            # 엑셀 행 번호(1-기준)
    messages: List[str]


class BulkUploadResult(BaseModel):
    created: int
    errors: List[BulkRowError]


class BatchRequest(BaseModel):
    """여러 자료에 같은 작업을 한 번에 — 삭제 또는 상태 전환(review·published·draft)."""
    ids: List[int] = Field(..., min_length=1, max_length=500)
    action: str = Field(..., description="delete | review | published | draft")


class BatchResult(BaseModel):
    affected: int
    skipped: List[int]  # 현재 상태에서 허용되지 않는 전환이라 건너뛴 id

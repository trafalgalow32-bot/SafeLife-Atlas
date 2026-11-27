# models/archive.py — 자료실 DB 테이블
#
# API 응답 DTO(app/schemas/archive.py의 ArchiveItem)와 분리된 "저장" 모델.
# 공개 읽기는 status == "published" 행만 노출한다.
#
# 2026-11-27 확장: 원본(KISTEP 사회문제해결플랫폼) 일괄등록 양식을 계승해
# 자료 유형·영역·하위 키워드·해시태그를 받고, 본 플랫폼 고유로 요약·노드ID를 더한다.
# 기존 테이블에는 db.init_db()가 컬럼을 추가한다(create_all은 컬럼을 늘리지 않음).

from typing import Optional
from sqlmodel import SQLModel, Field


class ArchiveRecord(SQLModel, table=True):
    __tablename__ = "archive_items"

    id: Optional[int] = Field(default=None, primary_key=True)
    title: str
    field: str            # 10대 분야
    license: str          # 공공누리 유형
    org: str              # 발행기관
    date: str             # 발행 시점 (YYYY.MM 또는 YYYY.MM.DD)
    url: Optional[str] = Field(default=None)   # 원문 URL(재호스팅 X)
    status: str = Field(default="published", index=True)
    # --- 2026-11-27 확장 ---
    kind: Optional[str] = Field(default=None)          # 자료 유형 (정책·자료·행사·학습)
    area: Optional[str] = Field(default=None)          # 43개 영역 (또는 '기타')
    sub_keywords: Optional[str] = Field(default=None)  # 하위 사회문제 키워드 (쉼표 구분)
    hashtags: Optional[str] = Field(default=None)      # 일반 해시태그 (쉼표 구분)
    summary: Optional[str] = Field(default=None)       # 2~3줄 요약 (원본의 첫 페이지 이미지 대체)
    node_ids: Optional[str] = Field(default=None)      # 근거 노드 (예: "C04, E01, (C05)" — 괄호 = 간접)

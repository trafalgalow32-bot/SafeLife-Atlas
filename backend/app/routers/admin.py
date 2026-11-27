# routers/admin.py — 관리자 전용 자료실 쓰기 (slice 2)
#
# 공개 읽기(main.py /archive)와 분리된 보호 영역. 모든 쓰기는 require_admin(JWT) 통과 필요.
# 쓰기는 DB가 있어야 가능 → 엔진 없으면 503(읽기처럼 seed 폴백할 수 없음).

import io
from datetime import date, datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from fastapi.security import OAuth2PasswordRequestForm

from app.auth import verify_credentials, create_access_token, require_admin
from app.db import get_engine
from app.schemas.archive import (
    ArchiveAdminItem, ArchiveCreate, ArchiveUpdate, BulkRowError, BulkUploadResult,
    BatchRequest, BatchResult,
)
from app.taxonomy import validate as validate_taxonomy

LICENSES = ["제1유형", "제2유형", "제3유형", "제4유형"]


def _check(kind, field, area, license_) -> List[str]:
    errors = validate_taxonomy(kind, field, area)
    if license_ is not None and license_ not in LICENSES:
        errors.append(f"공공누리 유형 '{license_}'은(는) {'·'.join(LICENSES)} 중 하나여야 합니다.")
    return errors

router = APIRouter(prefix="/api/v1/admin", tags=["admin"])


def _require_engine():
    engine = get_engine()
    if engine is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="DB가 설정되지 않아 쓰기를 처리할 수 없습니다. (DATABASE_URL 미설정)",
        )
    return engine


@router.post("/login")
def login(form: OAuth2PasswordRequestForm = Depends()):
    """단일 관리자 로그인 → JWT 발급. 공개 가입 없음."""
    if not verify_credentials(form.username, form.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="아이디 또는 비밀번호가 올바르지 않습니다.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    token = create_access_token(subject=form.username)
    return {"access_token": token, "token_type": "bearer"}


@router.get("/archive", response_model=List[ArchiveAdminItem])
def admin_list_archive(_: str = Depends(require_admin)):
    """관리자 목록: draft 포함 전체 자료(공개 /archive는 published만)."""
    engine = _require_engine()
    from sqlmodel import Session, select
    from app.models.archive import ArchiveRecord
    with Session(engine) as session:
        return session.exec(select(ArchiveRecord)).all()


@router.post("/archive", response_model=ArchiveAdminItem, status_code=status.HTTP_201_CREATED)
def admin_create_archive(payload: ArchiveCreate, _: str = Depends(require_admin)):
    """자료 신규 등록. 기본 status=draft(검토→발행 워크플로)."""
    errors = _check(payload.kind, payload.field, payload.area, payload.license)
    if errors:
        raise HTTPException(status_code=422, detail=" / ".join(errors))
    engine = _require_engine()
    from sqlmodel import Session
    from app.models.archive import ArchiveRecord
    row = ArchiveRecord(**payload.model_dump())
    with Session(engine) as session:
        session.add(row)
        session.commit()
        session.refresh(row)
    return row


@router.patch("/archive/{item_id}", response_model=ArchiveAdminItem)
def admin_update_archive(item_id: int, payload: ArchiveUpdate, _: str = Depends(require_admin)):
    """부분 수정 + 상태 전환(draft→published 등). 보낸 필드만 반영."""
    engine = _require_engine()
    from sqlmodel import Session
    from app.models.archive import ArchiveRecord
    with Session(engine) as session:
        row = session.get(ArchiveRecord, item_id)
        if row is None:
            raise HTTPException(status_code=404, detail="해당 자료를 찾을 수 없습니다.")
        changes = payload.model_dump(exclude_unset=True)
        merged = {k: changes.get(k, getattr(row, k)) for k in ("kind", "field", "area", "license")}
        errors = _check(merged["kind"], merged["field"], merged["area"], merged["license"])
        # 확장 이전에 등록된 행(분류 미기입)의 상태 전환만 하는 경우는 막지 않는다
        if errors and set(changes) - {"status"}:
            raise HTTPException(status_code=422, detail=" / ".join(errors))
        for k, v in changes.items():
            setattr(row, k, v)
        session.add(row)
        session.commit()
        session.refresh(row)
    return row


@router.delete("/archive/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_archive(item_id: int, _: str = Depends(require_admin)):
    engine = _require_engine()
    from sqlmodel import Session
    from app.models.archive import ArchiveRecord
    with Session(engine) as session:
        row = session.get(ArchiveRecord, item_id)
        if row is None:
            raise HTTPException(status_code=404, detail="해당 자료를 찾을 수 없습니다.")
        session.delete(row)
        session.commit()
    return None


# --- 일괄 등록 (원본 플랫폼의 '일괄등록 양식' 업로드를 계승) ---
# 양식 열(머리글 이름으로 매칭, 순서 무관). 필수 열은 비면 그 행이 오류.
BULK_COLUMNS = {
    "자료 유형": ("kind", True),
    "분야": ("field", True),
    "영역": ("area", True),
    "하위 키워드": ("sub_keywords", False),
    "해시태그": ("hashtags", False),
    "제목": ("title", True),
    "발행기관": ("org", True),
    "발행 시점": ("date", True),
    "원문 URL": ("url", False),
    "공공누리 유형": ("license", True),
    "요약": ("summary", False),
    "근거 노드ID": ("node_ids", False),
}
MAX_BULK_BYTES = 2 * 1024 * 1024
MAX_BULK_ROWS = 300


def _cell_text(v) -> Optional[str]:
    if v is None:
        return None
    if isinstance(v, (datetime, date)):
        return v.strftime("%Y.%m.%d")
    t = str(v).strip()
    return t or None


@router.post("/archive/bulk", response_model=BulkUploadResult)
async def admin_bulk_upload(file: UploadFile = File(...), _: str = Depends(require_admin)):
    """일괄등록 양식(.xlsx) 업로드 → 전 행을 '작성 중'으로 등록.

    하나라도 오류가 있으면 아무것도 등록하지 않고 행별 오류만 돌려준다(전부 아니면 전무).
    검토·발행은 기존 워크플로(작성 중 → 검토 중 → 발행)를 그대로 거친다.
    """
    engine = _require_engine()
    raw = await file.read(MAX_BULK_BYTES + 1)
    if len(raw) > MAX_BULK_BYTES:
        raise HTTPException(status_code=413, detail="파일이 너무 큽니다(최대 2MB).")
    try:
        from openpyxl import load_workbook
        wb = load_workbook(io.BytesIO(raw), read_only=True, data_only=True)
        ws = wb.worksheets[0]
        rows = list(ws.iter_rows(values_only=True))
    except Exception:
        raise HTTPException(status_code=400, detail="엑셀(.xlsx) 파일을 읽을 수 없습니다. 일괄등록 양식을 사용해 주세요.")
    if not rows:
        raise HTTPException(status_code=400, detail="빈 파일입니다.")

    header = [(_cell_text(h) or "") for h in rows[0]]
    col_index = {}
    for name in BULK_COLUMNS:
        if name in header:
            col_index[name] = header.index(name)
    missing = [n for n, (_, req) in BULK_COLUMNS.items() if req and n not in col_index]
    if missing:
        raise HTTPException(status_code=400, detail=f"양식 머리글이 없습니다: {', '.join(missing)}")

    payloads: List[ArchiveCreate] = []
    errors: List[BulkRowError] = []
    for i, r in enumerate(rows[1:], start=2):
        values = {}
        for name, (key, _req) in BULK_COLUMNS.items():
            idx = col_index.get(name)
            values[key] = _cell_text(r[idx]) if idx is not None and idx < len(r) else None
        if not any(values.values()):
            continue  # 빈 행 건너뜀
        msgs = [f"'{n}' 칸이 비어 있습니다." for n, (k, req) in BULK_COLUMNS.items() if req and not values[k]]
        msgs += _check(values["kind"], values["field"], values["area"], values["license"])
        if msgs:
            errors.append(BulkRowError(row=i, messages=msgs))
        else:
            payloads.append(ArchiveCreate(**values, status="draft"))
    if len(payloads) + len(errors) > MAX_BULK_ROWS:
        raise HTTPException(status_code=400, detail=f"한 번에 최대 {MAX_BULK_ROWS}건까지 올릴 수 있습니다.")
    if errors:
        return BulkUploadResult(created=0, errors=errors)
    if not payloads:
        raise HTTPException(status_code=400, detail="등록할 자료 행이 없습니다.")

    from sqlmodel import Session
    from app.models.archive import ArchiveRecord
    with Session(engine) as session:
        for p in payloads:
            session.add(ArchiveRecord(**p.model_dump()))
        session.commit()
    return BulkUploadResult(created=len(payloads), errors=[])


# --- 일괄 선택 작업 (삭제·상태 전환) ---
# 상태 전환은 단건 화면과 같은 규칙만 허용한다(작성 중→검토 중→발행, 반려·내리기는 작성 중으로).
ALLOWED_FROM = {
    "review": {"draft"},
    "published": {"review"},
    "draft": {"review", "published"},
}


@router.post("/archive/batch", response_model=BatchResult)
def admin_batch(payload: BatchRequest, _: str = Depends(require_admin)):
    if payload.action != "delete" and payload.action not in ALLOWED_FROM:
        raise HTTPException(status_code=422, detail="action은 delete·review·published·draft 중 하나여야 합니다.")
    engine = _require_engine()
    from sqlmodel import Session, select
    from app.models.archive import ArchiveRecord
    affected, skipped = 0, []
    with Session(engine) as session:
        rows = session.exec(select(ArchiveRecord).where(ArchiveRecord.id.in_(payload.ids))).all()
        found = {r.id for r in rows}
        skipped.extend(i for i in payload.ids if i not in found)
        for row in rows:
            if payload.action == "delete":
                session.delete(row)
                affected += 1
            elif row.status in ALLOWED_FROM[payload.action]:
                row.status = payload.action
                session.add(row)
                affected += 1
            else:
                skipped.append(row.id)
        session.commit()
    return BatchResult(affected=affected, skipped=skipped)

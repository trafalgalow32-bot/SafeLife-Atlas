# taxonomy.py — 자료실 분류 체계 (KISTEP 사회문제해결플랫폼 '알림' 분류를 따름)
#
# 10대 분야 › 43개 영역은 (KISTEP) 사회문제해결플랫폼 필터의 현재 표기 그대로다
# (2026-11-27 라이브 확인). 각 분야에는 '기타'(분야 내 43개 밖 문제)를 허용한다.
# 자료 유형은 원본 일괄등록 양식의 '세부구분1'(말머리)을 이름만 바꿔 계승한다.

KINDS = ["정책", "자료", "행사", "학습"]

FIELD_AREAS: dict[str, list[str]] = {
    "가족": ["1인가구 소외", "가정폭력", "고령화", "저출산(저출생)"],
    "건강": ["만성질환", "정신질환·지적장애", "중독", "퇴행성 뇌/신경 질환", "희귀난치성 질환"],
    "교육": ["교육격차", "학교폭력"],
    "문화여가": ["문화·여가공간 미비", "문화소외"],
    "사회통합": ["디지털 격차", "사회 양극화 및 갈등", "의료격차", "일자리 부족", "취약계층 생활불편"],
    "생활안전": ["가정 안전사고", "먹거리 안전", "보이스 피싱", "사생활 침해", "사이버 범죄", "성범죄"],
    "에너지": ["에너지 빈곤", "전력수급"],
    "재난재해": ["감염병", "기상재해", "방사능 오염", "소방안전", "지진", "화학 사고"],
    "주거교통": ["교통안전", "교통혼잡", "불량/노후 주택"],
    "환경": ["미세먼지", "미세플라스틱", "산업폐기물", "생활 소음", "생활 폐기물", "수질 오염", "실내 공기오염", "환경 호르몬"],
    "기타": ["복합"],
}
OTHER_AREA = "기타"


def areas_for(field: str) -> list[str]:
    base = FIELD_AREAS.get(field, [])
    return base if field == "기타" else base + [OTHER_AREA]


def validate(kind: str | None, field: str | None, area: str | None) -> list[str]:
    """분류값 검증. 문제 목록을 돌려준다(빈 목록 = 통과)."""
    errors: list[str] = []
    if kind is not None and kind not in KINDS:
        errors.append(f"자료 유형 '{kind}'은(는) {'·'.join(KINDS)} 중 하나여야 합니다.")
    if field is not None and field not in FIELD_AREAS:
        errors.append(f"분야 '{field}'은(는) 10대 분야 목록에 없습니다.")
    if field in FIELD_AREAS and area is not None and area not in areas_for(field):
        errors.append(f"영역 '{area}'은(는) '{field}' 분야의 영역이 아닙니다.")
    return errors

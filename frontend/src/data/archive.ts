// archive.ts — 자료실 타입 + 번들 폴백.
// 원천은 백엔드 /archive(DB published 우선, seed JSON 폴백). 아래 폴백은 백엔드 미응답 시에만 쓰인다.

export interface ArchiveItem {
  id?: number | null;
  title: string;
  field: string; // 10대 분야
  license: string;
  org: string;
  date: string;
  url?: string | null;
  // 2026-11-27 확장 — 원본 일괄등록 양식 계승 + 본 플랫폼 고유(요약·노드ID)
  kind?: string | null; // 자료 유형 (정책·자료·행사·학습)
  area?: string | null; // 43개 영역 또는 '기타'
  sub_keywords?: string | null;
  hashtags?: string | null;
  summary?: string | null;
  node_ids?: string | null;
}

// 2026-11-27: 초기 샘플 5건 제거(원문 미확인·공공누리 불확실). 실자료는 /admin 검토 → 발행으로만 게시.
export const ARCHIVE_FALLBACK: ArchiveItem[] = [];

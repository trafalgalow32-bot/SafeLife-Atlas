// archive.ts — 자료실 타입 + 번들 폴백.
// 원천(source of truth)은 backend/app/data/archive.json. 아래 폴백은 백엔드 /archive 가
// 콜드스타트·오류로 미응답일 때만 쓰여 공개 화면이 비는 것을 막는다(슬라이스 1에서 DB+폴백으로 확장).

export interface ArchiveItem {
  title: string;
  field: string;
  license: string;
  org: string;
  date: string;
  url?: string;
}

// 2026-11-27: 초기 샘플 5건 제거(원문 미확인·공공누리 불확실). 실자료는 /admin 검토 → 발행으로만 게시.
export const ARCHIVE_FALLBACK: ArchiveItem[] = [];

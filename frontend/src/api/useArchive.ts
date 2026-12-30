// useArchive.ts — 자료실 목록을 백엔드에서 1회 로드. 실패 시 번들 폴백으로 공개 화면 보존.

import { useEffect, useState } from 'react';
import { fetchArchive } from './client';
import { ARCHIVE_FALLBACK, type ArchiveItem } from '../data/archive';

// 한 번 받은 목록을 기억해 둔다. 다른 페이지에 갔다가 돌아와도 빈 화면부터 시작하지 않게(12-30: 홈에서 뒤로 가기 때 화면이 밀리던 문제).
// 새로고침하면 비워지고, 페이지를 열 때마다 뒤에서 새 목록도 다시 받는다.
let remembered: ArchiveItem[] = [];

export function useArchive() {
  const [items, setItems] = useState<ArchiveItem[]>(remembered);
  const [loading, setLoading] = useState(remembered.length === 0);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    fetchArchive()
      .then((data) => {
        if (!active) return;
        if (data.length > 0) remembered = data;
        setItems(data.length > 0 ? data : ARCHIVE_FALLBACK);
        setError(false);
      })
      .catch(() => {
        if (!active) return;
        setItems(remembered.length > 0 ? remembered : ARCHIVE_FALLBACK);
        setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { items, loading, error };
}

// 원문 URL 비교용 정규화(앞뒤 공백·프로토콜·끝 슬래시·대소문자 차이 무시) — 탐색기 근거 칩 ↔ 자료실 게시글 짝짓기
export function normalizeUrl(url?: string | null): string {
  return (url ?? '').trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '').toLowerCase();
}

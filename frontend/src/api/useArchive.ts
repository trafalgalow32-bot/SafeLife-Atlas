// useArchive.ts — 자료실 목록을 백엔드에서 1회 로드. 실패 시 번들 폴백으로 공개 화면 보존.

import { useEffect, useState } from 'react';
import { fetchArchive } from './client';
import { ARCHIVE_FALLBACK, type ArchiveItem } from '../data/archive';

export function useArchive() {
  const [items, setItems] = useState<ArchiveItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    fetchArchive()
      .then((data) => {
        if (!active) return;
        setItems(data.length > 0 ? data : ARCHIVE_FALLBACK);
        setError(false);
      })
      .catch(() => {
        if (!active) return;
        setItems(ARCHIVE_FALLBACK);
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

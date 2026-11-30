// useIsNarrow.ts — 좁은 화면(모바일) 감지. 인라인 스타일 구조라 CSS 미디어쿼리 대신 matchMedia로 분기한다.

import { useEffect, useState } from 'react';

// 기본 768px = 좁은 화면(세로 배치). 400px = 아주 좁은 화면(폴드 접은 화면 등, 목록 뷰 기본).
export const NARROW_MAX = 768;
export const VERY_NARROW_MAX = 400;

export function useIsNarrow(maxWidth: number = NARROW_MAX): boolean {
  const query = `(max-width: ${maxWidth}px)`;
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setNarrow(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return narrow;
}

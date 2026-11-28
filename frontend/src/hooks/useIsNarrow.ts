// useIsNarrow.ts — 좁은 화면(모바일) 감지. 인라인 스타일 구조라 CSS 미디어쿼리 대신 matchMedia로 분기한다.

import { useEffect, useState } from 'react';

const NARROW_QUERY = '(max-width: 768px)';

export function useIsNarrow(): boolean {
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia(NARROW_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(NARROW_QUERY);
    const onChange = () => setNarrow(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return narrow;
}

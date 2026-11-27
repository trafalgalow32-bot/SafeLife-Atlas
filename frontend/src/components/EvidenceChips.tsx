// EvidenceChips.tsx — 근거 칩(부처 보도자료) 목록. 드로어·접근성 목록 뷰 공용.
// 원문 링크·기관·날짜·공공누리·직접/간접을 함께 보여 추적 가능성을 확보한다(출처 원칙, 결정 로그 부록 Q).

import type { CSSProperties } from 'react';
import type { ReferenceChip } from '../types/graph';

// 화면에는 숨기고 스크린리더에만 읽히는 텍스트
const visuallyHidden: CSSProperties = {
  position: 'absolute', width: 1, height: 1, padding: 0, margin: -1,
  overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap', border: 0,
};

export function EvidenceChips({ chips, compact = false }: { chips: ReferenceChip[]; compact?: boolean }) {
  if (chips.length === 0) return null;
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: compact ? 4 : 8 }}>
      {chips.map((chip, idx) => {
        const isDirect = chip.directness !== 'indirect';
        return (
          <li
            key={idx}
            style={{
              background: compact ? 'transparent' : '#f8fafc',
              border: compact ? 'none' : '1px solid #e2e8f0',
              padding: compact ? 0 : '10px 12px',
              borderRadius: 6,
              fontSize: 12,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginBottom: 3 }}>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '1px 6px',
                  borderRadius: 4,
                  background: isDirect ? '#f0fdf4' : '#fffbeb',
                  color: isDirect ? '#15803d' : '#b45309',
                  border: `1px solid ${isDirect ? '#bbf7d0' : '#fde68a'}`,
                }}
              >
                {isDirect ? '직접 근거' : '간접 근거'}
              </span>
              <span style={{ color: '#475569' }}>
                {[chip.org, chip.date, chip.category].filter(Boolean).join(' · ')}
              </span>
            </div>
            {chip.url ? (
              <a href={chip.url} target="_blank" rel="noopener noreferrer" style={{ color: '#0369a1', fontWeight: 600, lineHeight: 1.4 }}>
                {chip.title}
                <span style={visuallyHidden}> (원문, 새 창)</span>
              </a>
            ) : (
              <span style={{ color: '#1e293b', lineHeight: 1.4 }}>{chip.title}</span>
            )}
            {chip.license && <div style={{ color: '#64748b', fontSize: 11, marginTop: 2 }}>{chip.license}</div>}
          </li>
        );
      })}
    </ul>
  );
}

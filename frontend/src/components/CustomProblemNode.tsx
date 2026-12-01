// CustomProblemNode.tsx

import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Zap, Target } from 'lucide-react';
import { INTERVENTION_META, chipCounts, type ProblemNodeData } from '../types/graph';

// 묶음 배치(대표 영역)에서 GraphCanvas가 덧붙이는 표시용 필드
type CardData = ProblemNodeData & { compact?: boolean; dimmed?: boolean };

interface CustomProblemNodeProps {
  data: CardData;
}

// 연결선은 항상 원인(오른쪽) → 영향(왼쪽). 쓰지 않는 쪽 핸들은 만들지 않고, 쓰는 쪽도 점은 숨긴다(12-01 Gemini 리뷰: 시각 노이즈)
const hiddenHandle = { opacity: 0, width: 6, height: 6, border: 'none', pointerEvents: 'none' as const };

// 묶음 배치용 2줄 카드: 묶음 상자에 원인·영향이 이미 있으니 카드에선 빼고, 근거 건수는 배지 하나로.
// 근거 미발견은 연한 회색·그림자 없음으로 한 톤 눌러 근거 있는 칸이 먼저 보이게(12-01).
const CompactCard: React.FC<{ data: CardData }> = ({ data }) => {
  const isCause = data.node_type === 'CAUSE';
  const evidence = INTERVENTION_META[data.intervention ?? 'NO_EVIDENCE'];
  const none = !data.intervention || data.intervention === 'NO_EVIDENCE';
  const c = chipCounts(data);
  const badge =
    data.intervention === 'DIRECT'
      ? `직접 근거 ${c.direct}${c.indirect ? ` · 간접 ${c.indirect}` : ''}`
      : data.intervention === 'INDIRECT'
        ? `간접 근거 ${c.indirect}`
        : '근거 미발견';
  return (
    <div
      style={{
        width: '210px',
        padding: '7px 10px 8px',
        background: none ? '#f8fafc' : '#ffffff',
        border: `1.5px ${none ? 'dashed' : 'solid'} ${evidence.border}`,
        borderRadius: '8px',
        boxShadow: none ? 'none' : '0 2px 6px rgba(15,23,42,0.10)',
        cursor: 'pointer',
        fontFamily: 'sans-serif',
        opacity: data.dimmed ? 0.4 : 1,
        transition: 'opacity 0.15s',
      }}
    >
      {!isCause && <Handle type="target" position={Position.Left} style={hiddenHandle} />}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 3 }}>
        <span style={{ fontSize: '10px', fontWeight: 600, color: '#64748b' }}>{data.id}</span>
        <span
          style={{
            fontSize: '10px',
            padding: '1px 6px',
            borderRadius: 4,
            background: none ? '#ffffff' : evidence.bg,
            color: evidence.color,
            fontWeight: 700,
            whiteSpace: 'nowrap',
          }}
        >
          {badge}
        </span>
      </div>
      <div
        style={{ fontWeight: 700, color: '#0f172a', fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
        title={data.label}
      >
        {data.label}
      </div>
      {isCause && <Handle type="source" position={Position.Right} style={hiddenHandle} />}
    </div>
  );
};

const quadrantColors: Record<string, { bg: string; border: string; text: string }> = {
  TECH_DRIVEN: { bg: '#eff6ff', border: '#3b82f6', text: '#1d4ed8' },
  POLICY_DRIVEN: { bg: '#fef2f2', border: '#ef4444', text: '#b91c1c' },
  BALANCED: { bg: '#f0fdf4', border: '#22c55e', text: '#15803d' },
  LONG_TERM: { bg: '#f8fafc', border: '#94a3b8', text: '#475569' },
};

export const CustomProblemNode: React.FC<CustomProblemNodeProps> = memo(({ data }) => {
  if (data.compact) return <CompactCard data={data} />;
  const isCause = data.node_type === 'CAUSE';
  // 근거 칩 도메인이면 판정 등급으로, 아니면 사분면으로 색을 정한다
  const evidence = data.intervention ? INTERVENTION_META[data.intervention] : null;
  const color = evidence
    ? { bg: evidence.bg, border: evidence.border, text: evidence.color }
    : quadrantColors[data.quadrant ?? 'BALANCED'] || quadrantColors.BALANCED;
  const counts = chipCounts(data);

  return (
    <div
      style={{
        width: '210px',
        padding: '8px 12px',
        background: '#ffffff',
        border: `1.5px ${evidence?.dashed ? 'dashed' : 'solid'} ${color.border}`,
        borderRadius: '8px',
        boxShadow: '0 2px 5px rgba(0,0,0,0.06)',
        cursor: 'pointer',
        fontSize: '11px',
        fontFamily: 'sans-serif',
      }}
    >
      {/* 엣지 연결 핸들 */}
      {!isCause && <Handle type="target" position={Position.Left} style={hiddenHandle} />}

      {/* 헤더: ID 뱃지 & 유형 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontWeight: 800, color: color.text, fontSize: '10px' }}>
          {isCause ? <Zap size={11} aria-hidden="true" /> : <Target size={11} aria-hidden="true" />}
          [{data.id}] {isCause ? '원인' : '영향'}
        </span>
        <span
          style={{
            fontSize: '9px',
            padding: '1px 5px',
            borderRadius: '4px',
            background: color.bg,
            color: color.text,
            fontWeight: 600,
          }}
        >
          {evidence ? evidence.short : (data.quadrant ?? '').replace('_', ' ')}
        </span>
      </div>

      {/* 세부문제 라벨 (말줄임) */}
      <div
        style={{
          fontWeight: 700,
          color: '#0f172a',
          fontSize: '12px',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          marginBottom: '6px',
        }}
        title={data.label}
      >
        {data.label}
      </div>

      {evidence ? (
        /* 근거 칩 집계 (모니터링 근거 기반 판정) */
        <div style={{ color: '#64748b', fontSize: '10px' }}>
          {counts.direct + counts.indirect > 0 ? (
            <span>근거 자료 <strong style={{ color: '#0f172a' }}>{counts.direct + counts.indirect}</strong>건 (직접 {counts.direct} · 간접 {counts.indirect})</span>
          ) : (
            <span>모니터링 자료에서 근거 미발견</span>
          )}
        </div>
      ) : (
        /* 지표 게이지 (시급성 vs 과기기대) */
        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '10px' }}>
          <span>시급성(추정): <strong style={{ color: '#0f172a' }}>{data.urgency_score}</strong></span>
          <span>과기기대(추정): <strong style={{ color: '#0f172a' }}>{data.tech_expectation_score}</strong></span>
        </div>
      )}

      {isCause && <Handle type="source" position={Position.Right} style={hiddenHandle} />}
    </div>
  );
});
// GraphCanvas.tsx

import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  BackgroundVariant,
  type Node,
  type Edge,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { hasEvidence, type ProblemNodeData, type ProblemEdgeData } from '../types/graph';
import type { NodeGroup } from '../data/domains';
import { CustomProblemNode } from './CustomProblemNode';
import { useIsNarrow } from '../hooks/useIsNarrow';

export type EdgeMode = 'hidden' | 'all'; // hidden = 첫 화면엔 화살표 없음, all = 전체 화살표

interface GraphCanvasProps {
  nodesData: ProblemNodeData[];
  edgesData: ProblemEdgeData[];
  onNodeClick: (node: ProblemNodeData) => void;
  // 묶음 배치(대표 영역). 없으면 기존 좌우 배치(파일럿) 그대로.
  groups?: NodeGroup[];
  edgeMode?: EdgeMode;
  selectedId?: string | null;
  onPaneClick?: () => void;
}

// 묶음 상자: 원본 KISTEP 문제트리의 분류(수요 폭증·공급 부족…)를 화면에 되살린다.
// 제목 옆 '근거 n/m'으로 어느 묶음이 비었는지 한눈에 보이게 한다(베타 피드백 12-01: 과제1 직관성).
type GroupBoxData = { label: string; side: 'CAUSE' | 'IMPACT'; found: number; total: number; width: number; height: number };
const GroupBox: React.FC<{ data: GroupBoxData }> = ({ data }) => (
  <div
    style={{
      width: data.width,
      height: data.height,
      background: '#ffffff',
      border: '1.5px dashed #cbd5e1',
      borderRadius: 12,
      boxSizing: 'border-box',
      padding: '7px 12px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      fontFamily: 'sans-serif',
      pointerEvents: 'none',
    }}
  >
    <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>
      {data.side === 'CAUSE' ? '원인' : '영향'} · {data.label}
    </span>
    <span style={{ fontSize: 12, fontWeight: 700, color: data.found > 0 ? '#0f766e' : '#64748b' }}>
      근거 {data.found}/{data.total}
    </span>
  </div>
);

// 첫 화면 안내: 원인과 영향 사이 빈자리(화살표가 나타날 자리)에 띄우고, 카드를 고르면 사라진다(12-30)
const ClickHint: React.FC = () => (
  <div
    style={{
      width: HINT_W, boxSizing: 'border-box', padding: '14px 8px', textAlign: 'center', pointerEvents: 'none',
      background: '#e6f4f2', color: '#0f5156', borderRadius: 14, fontFamily: 'sans-serif', fontSize: 19, fontWeight: 700, lineHeight: 1.4,
    }}
  >
    <span aria-hidden="true">👆<br /></span>
    아무 카드나
    <br />
    눌러 보세요
  </div>
);

const nodeTypes = {
  customProblem: CustomProblemNode,
  groupBox: GroupBox,
  clickHint: ClickHint,
};

// 묶음 배치 상수: 카드 폭 210 · 2줄 카드 실측 높이 56~57(12-01 측정 기반 — 이전 ROW 74는 3줄 카드 76~77px보다 작아 겹쳤음)
const CARD_W = 210;
const CARD_H = 57;
const CARD_GAP = 12;
const ROW = CARD_H + CARD_GAP;
const HEADER = 34;
const PAD_X = 14;
const PAD_BOTTOM = 12;
const GROUP_GAP = 24;
const HINT_W = 142;

function getGroupedLayout(nodesData: ProblemNodeData[], groups: NodeGroup[], edgesData: ProblemEdgeData[], selectedId?: string | null): Node[] {
  const byId = new Map(nodesData.map((n) => [n.id, n]));
  // 선택 시 그 세부문제와 이어진 칸만 선명하게, 나머지는 흐리게(12-01: 사용자 승인 — 첫 화면에는 적용 안 됨)
  const linked = new Set<string>();
  if (selectedId) {
    linked.add(selectedId);
    edgesData.forEach((e) => {
      if (e.source === selectedId) linked.add(e.target);
      if (e.target === selectedId) linked.add(e.source);
    });
  }
  const cardData = (node: ProblemNodeData) => ({ ...node, compact: true, dimmed: !!selectedId && !linked.has(node.id) });
  const nodes: Node[] = [];
  const cursor = { CAUSE: 20, IMPACT: 20 };
  const colX = { CAUSE: 50, IMPACT: 470 };
  groups.forEach((g, gi) => {
    const members = g.ids.map((id) => byId.get(id)).filter((n): n is ProblemNodeData => !!n);
    const y = cursor[g.side];
    const height = HEADER + members.length * CARD_H + Math.max(members.length - 1, 0) * CARD_GAP + PAD_BOTTOM;
    nodes.push({
      id: `group-${gi}`,
      type: 'groupBox',
      position: { x: colX[g.side] - PAD_X, y },
      data: { label: g.label, side: g.side, found: members.filter(hasEvidence).length, total: members.length, width: CARD_W + PAD_X * 2, height },
      selectable: false,
      draggable: false,
      focusable: false,
      connectable: false,
      zIndex: -1,
    });
    members.forEach((node, i) => {
      nodes.push({
        id: node.id,
        type: 'customProblem',
        position: { x: colX[g.side], y: y + HEADER + i * ROW },
        data: cardData(node),
      });
    });
    cursor[g.side] = y + height + GROUP_GAP;
  });
  // 묶음에 없는 세부문제가 있으면 맨 아래에 이어 붙인다(데이터 누락 방어)
  const placed = new Set(groups.flatMap((g) => g.ids));
  nodesData.filter((n) => !placed.has(n.id)).forEach((node) => {
    const side = node.node_type;
    nodes.push({ id: node.id, type: 'customProblem', position: { x: colX[side], y: cursor[side] }, data: cardData(node) });
    cursor[side] += ROW;
  });
  return nodes;
}

// 연결선: 카드를 고르면 그 카드에 이어진 선만, 고르지 않았으면 전체(화면에 보일지는 아래 ReactFlow의 edges에서 정한다).
// 전체일 때는 양 끝에 모두 근거가 있는 선만 진한 색.
// 선 자체는 분석자 추론 레이어 — 근거가 있는 건 양 끝의 세부문제다.
function getGroupedEdges(nodesData: ProblemNodeData[], edgesData: ProblemEdgeData[], selectedId?: string | null): Edge[] {
  const byId = new Map(nodesData.map((n) => [n.id, n]));
  const TEAL = '#0f766e';
  const GRAY = '#94a3b8';
  return edgesData
    .map((edge, index) => {
      const both = hasEvidence(byId.get(edge.source)) && hasEvidence(byId.get(edge.target));
      let visible: boolean;
      let strong: boolean;
      if (selectedId) {
        visible = edge.source === selectedId || edge.target === selectedId;
        strong = visible;
      } else {
        visible = true;
        strong = both;
      }
      if (!visible) return null;
      const color = strong ? TEAL : GRAY;
      return {
        id: `edge-${edge.source}-${edge.target}-${index}`,
        source: edge.source,
        target: edge.target,
        style: { stroke: color, strokeWidth: strong ? 2 : 1.2 },
        markerEnd: { type: MarkerType.ArrowClosed, color },
      } as Edge;
    })
    .filter((e): e is Edge => e !== null);
}

// 좌/우 분리 및 2열 계층 그리드 좌표 수식
function getStructuredLayout(
  nodesData: ProblemNodeData[],
  edgesData: ProblemEdgeData[]
): { nodes: Node[]; edges: Edge[] } {
  const causes = nodesData.filter((n) => n.node_type === 'CAUSE');
  const impacts = nodesData.filter((n) => n.node_type === 'IMPACT');

  const nodes: Node[] = [];

  // 원인이 영향보다 훨씬 많으면(예: 보이스피싱 16:6) 원인을 2열 지그재그로,
  // 비슷하면(예: 고령화·돌봄 9:10) 원인·영향을 각 1열로 세워 세로 길이를 맞춘다.
  const twoColumnCauses = causes.length > impacts.length * 1.5;

  if (twoColumnCauses) {
    // 발생 원인: 좌측 2개 컬럼으로 지그재그 배치
    causes.forEach((node, index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      nodes.push({
        id: node.id,
        type: 'customProblem',
        position: { x: col * 260 + 50, y: row * 85 + 40 },
        data: { ...node },
      });
    });

    // 파급 영향: 우측 컬럼으로 일렬 배치
    impacts.forEach((node, index) => {
      nodes.push({
        id: node.id,
        type: 'customProblem',
        position: { x: 620, y: index * 110 + 80 },
        data: { ...node },
      });
    });
  } else {
    // 원인·영향 각 1열. 두 열의 전체 높이를 같게 맞춰 화살표가 고르게 퍼지도록 한다.
    const rowGap = 80;
    const totalHeight = Math.max(causes.length, impacts.length) * rowGap;
    const causeGap = totalHeight / Math.max(causes.length, 1);
    const impactGap = totalHeight / Math.max(impacts.length, 1);
    causes.forEach((node, index) => {
      nodes.push({
        id: node.id,
        type: 'customProblem',
        position: { x: 50, y: index * causeGap + 40 },
        data: { ...node },
      });
    });
    impacts.forEach((node, index) => {
      nodes.push({
        id: node.id,
        type: 'customProblem',
        position: { x: 470, y: index * impactGap + 40 },
        data: { ...node },
      });
    });
  }

  const edges: Edge[] = edgesData.map((edge, index) => ({
    id: `edge-${edge.source}-${edge.target}-${index}`,
    source: edge.source,
    target: edge.target,
    animated: true,
    style: { stroke: '#3b82f6', strokeWidth: 1.5 },
    markerEnd: {
      type: MarkerType.ArrowClosed,
      color: '#3b82f6',
    },
  }));

  return { nodes, edges };
}

export const GraphCanvas: React.FC<GraphCanvasProps> = ({
  nodesData,
  edgesData,
  onNodeClick,
  groups,
  edgeMode = 'hidden',
  selectedId,
  onPaneClick,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isReady, setIsReady] = useState<boolean>(false);

  const grouped = !!groups && groups.length > 0;

  // 노드 배치는 데이터가 바뀔 때만 다시 계산(토글·선택 때 fitView가 흔들리지 않게)
  const legacy = useMemo(() => getStructuredLayout(nodesData, edgesData), [nodesData, edgesData]);
  const groupedNodes = useMemo(
    () => (grouped ? getGroupedLayout(nodesData, groups!, edgesData, selectedId) : null),
    [grouped, nodesData, groups, edgesData, selectedId]
  );
  const groupedEdges = useMemo(
    () => (grouped ? getGroupedEdges(nodesData, edgesData, selectedId) : null),
    [grouped, nodesData, edgesData, selectedId]
  );
  const isNarrow = useIsNarrow();
  const showHint = grouped && !selectedId && edgeMode === 'hidden' && !isNarrow; // 좁은 화면은 글씨가 너무 작아져 위쪽 안내 문구로 대신한다
  const nodes = useMemo(() => {
    const base = groupedNodes ?? legacy.nodes;
    if (!showHint) return base;
    const hint: Node = {
      id: 'click-hint', type: 'clickHint', position: { x: 294, y: 330 }, data: {},
      selectable: false, draggable: false, focusable: false, connectable: false,
    };
    return [...base, hint];
  }, [groupedNodes, legacy, showHint]);
  // 묶음이 없는 영역(파일럿)도 카드를 고르면 그 카드에 이어진 선만 남긴다
  const baseEdges = useMemo(
    () => groupedEdges ?? legacy.edges.filter((e) => !selectedId || e.source === selectedId || e.target === selectedId),
    [groupedEdges, legacy, selectedId]
  );

  // 모바일(좁은 화면): 그래프를 '고정된 그림'처럼 다룬다(베타 피드백 12-09: "그림이 움직여서 보기 힘들다", "이미지가 같이 움직인다")
  // - 한 손가락 드래그는 그래프 이동 대신 페이지 스크롤로 넘긴다(아래 panOnDrag + index.css의 touch-scroll)
  // - 노드 끌어 옮기기 끔, 흐르는 점선 애니메이션 끔(작은 화면에서 시선 분산)
  // - 확대·이동은 두 손가락 핀치 또는 하단 컨트롤 버튼으로
  const edges = useMemo(
    () => (isNarrow ? baseEdges.map((e) => (e.animated ? { ...e, animated: false } : e)) : baseEdges),
    [isNarrow, baseEdges]
  );

  // 브라우저 리플로우(Reflow) 완료 후 부모 실제 픽셀(크기 > 0) 확정 시점에 ReactFlow 마운트
  useEffect(() => {
    let animationFrameId: number;

    const checkContainerSize = () => {
      if (
        containerRef.current &&
        containerRef.current.clientWidth > 0 &&
        containerRef.current.clientHeight > 0
      ) {
        setIsReady(true);
      } else {
        animationFrameId = requestAnimationFrame(checkContainerSize);
      }
    };

    checkContainerSize();

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: '#f8fafc',
      }}
    >
      {isReady && (
        <ReactFlow
          nodes={nodes}
          edges={selectedId || edgeMode === 'all' ? edges : []} // 고른 카드가 있거나 '전체 화살표 보기'면 선을, 아니면 빈 목록을(12-29)
          nodeTypes={nodeTypes}
          onNodeClick={(_, node) => {
            if (node.type !== 'customProblem') return;
            onNodeClick(node.data as unknown as ProblemNodeData);
          }}
          onPaneClick={onPaneClick}
          fitView
          nodesDraggable={!isNarrow}
          panOnDrag={!isNarrow}
          className={isNarrow ? 'touch-scroll' : undefined}
          // 기본 minZoom 0.5에선 폭 400px 미만에서 그래프가 양옆으로 잘림 → 전체가 들어오도록 하한을 낮춤(베타 피드백 11-30)
          minZoom={0.2}
          fitViewOptions={{ padding: 0.15, minZoom: 0.2 }}
          proOptions={{ hideAttribution: true }}
          style={{ width: '100%', height: '100%' }}
        >
          <Background variant={BackgroundVariant.Dots} gap={16} size={1} color="#cbd5e1" />
          {/* 가로 배치: 세로 4칸이 좁은 화면에서 왼쪽 아래 노드(C09)를 덮던 문제 해소(베타 피드백 11-30) */}
          <Controls orientation="horizontal" />
        </ReactFlow>
      )}
    </div>
  );
};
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
import type { ProblemNodeData, ProblemEdgeData } from '../types/graph';
import { CustomProblemNode } from './CustomProblemNode';

interface GraphCanvasProps {
  nodesData: ProblemNodeData[];
  edgesData: ProblemEdgeData[];
  onNodeClick: (node: ProblemNodeData) => void;
}

const nodeTypes = {
  customProblem: CustomProblemNode,
};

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
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isReady, setIsReady] = useState<boolean>(false);

  const { nodes, edges } = useMemo(
    () => getStructuredLayout(nodesData, edgesData),
    [nodesData, edgesData]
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
          edges={edges}
          nodeTypes={nodeTypes}
          onNodeClick={(_, node) => onNodeClick(node.data as unknown as ProblemNodeData)}
          fitView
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
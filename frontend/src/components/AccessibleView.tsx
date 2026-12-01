// AccessibleView.tsx

import React from 'react';
import { INTERVENTION_META, type ProblemNodeData, type ProblemEdgeData } from '../types/graph';
import type { NodeGroup } from '../data/domains';
import { EvidenceChips } from './EvidenceChips';

// 노드 요약 문구: 근거 칩 도메인은 판정, 점수 도메인은 점수
const summaryOf = (node: ProblemNodeData) =>
  node.intervention
    ? `과학기술 개입 판정: ${INTERVENTION_META[node.intervention].label}`
    : `분석자 추정 — 시급성: ${node.urgency_score}점 / 과기기대: ${node.tech_expectation_score}점`;

interface AccessibleViewProps {
  nodesData: ProblemNodeData[];
  edgesData: ProblemEdgeData[];
  onSelectNode: (node: ProblemNodeData) => void;
  groups?: NodeGroup[];
  archiveIdByUrl?: Map<string, number>;
}

// 묶음이 있으면 묶음 순서대로 정렬하고, 각 묶음의 첫 항목 앞에 묶음 제목을 붙인다
function withGroupHeads(list: ProblemNodeData[], groups: NodeGroup[] | undefined, side: 'CAUSE' | 'IMPACT') {
  if (!groups) return list.map((node) => ({ node, head: null as string | null }));
  const order = groups.filter((g) => g.side === side);
  const out: { node: ProblemNodeData; head: string | null }[] = [];
  order.forEach((g) => {
    const members = g.ids.map((id) => list.find((n) => n.id === id)).filter((n): n is ProblemNodeData => !!n);
    const found = members.filter((n) => n.intervention && n.intervention !== 'NO_EVIDENCE').length;
    members.forEach((node, i) => out.push({ node, head: i === 0 ? `${g.label} · 근거 ${found}/${members.length}` : null }));
  });
  list.filter((n) => !out.some((o) => o.node.id === n.id)).forEach((node) => out.push({ node, head: null }));
  return out;
}

const groupHeadStyle = { fontSize: 13, fontWeight: 700, color: '#0f766e', margin: '18px 0 8px' } as const;

export const AccessibleView: React.FC<AccessibleViewProps> = ({
  nodesData,
  edgesData,
  onSelectNode,
  groups,
  archiveIdByUrl,
}) => {
  const causes = nodesData.filter((n) => n.node_type === 'CAUSE');
  const impacts = nodesData.filter((n) => n.node_type === 'IMPACT');

  const getConnectedImpacts = (causeId: string) => {
    const targets = edgesData.filter((e) => e.source === causeId).map((e) => e.target);
    return impacts.filter((imp) => targets.includes(imp.id));
  };
  const getConnectedCauses = (impactId: string) => {
    const sources = edgesData.filter((e) => e.target === impactId).map((e) => e.source);
    return causes.filter((c) => sources.includes(c.id));
  };

  return (
    <div
      role="region"
      aria-label="사회문제 세부구조 대체 목록 뷰"
      style={{
        padding: '24px',
        overflowY: 'auto',
        height: '100%',
        maxWidth: '900px',
        margin: '0 auto',
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ fontSize: '20px', color: '#0f172a', marginBottom: '8px' }}>
          세부문제 목록
        </h2>
        <p style={{ fontSize: '14px', color: '#475569' }}>
          그래프를 글로 옮긴 목록입니다. 항목을 누르면 설명과 이어진 세부문제, 근거 자료가 펼쳐집니다. 키보드(Tab·Enter)와 화면 낭독기로도 이용할 수 있습니다.
        </p>
      </div>

      {/* 발생 원인 섹션 */}
      <section aria-labelledby="cause-heading" style={{ marginBottom: '32px' }}>
        <h3 id="cause-heading" style={{ fontSize: '17px', color: '#1e293b', borderBottom: '2px solid #cbd5e1', paddingBottom: '8px' }}>
          1. 발생 원인 세부문제 ({causes.length}개)
        </h3>
        <ul style={{ listStyle: 'none', padding: 0, margin: '16px 0 0 0' }}>
          {withGroupHeads(causes, groups, 'CAUSE').map(({ node, head }) => {
            const connected = getConnectedImpacts(node.id);
            return (
              <li key={node.id} style={{ marginBottom: '12px' }}>
                {head && <p style={groupHeadStyle}>{head}</p>}
                <details
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    padding: '12px',
                  }}
                >
                  <summary
                    style={{
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '14px',
                      color: '#0f172a',
                    }}
                  >
                    <span style={{ color: '#64748b' }}>[{node.id}]</span> {node.label} ({summaryOf(node)})
                  </summary>
                  
                  <div style={{ marginTop: '12px', fontSize: '13px', color: '#334155', lineHeight: 1.6 }}>
                    <p style={{ margin: '6px 0' }}><strong>상세 설명:</strong> {node.description}</p>
                    {node.quadrant && <p style={{ margin: '6px 0' }}><strong>대응 사분면:</strong> {node.quadrant}</p>}
                    
                    {connected.length > 0 && (
                      <div style={{ marginTop: '8px', padding: '8px', background: '#eff6ff', borderRadius: '4px' }}>
                        <strong style={{ color: '#1d4ed8' }}>이 원인이 이어지는 영향:</strong>
                        <ul style={{ margin: '4px 0 0 16px', padding: 0 }}>
                          {connected.map((c) => (
                            <li key={c.id}>
                              [{c.id}] {c.label}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {node.reference_chips.length > 0 && (
                      <div style={{ marginTop: '8px' }}>
                        <strong>{node.intervention ? '근거 자료:' : '연계 레퍼런스:'}</strong>
                        {node.intervention ? (
                          <div style={{ marginTop: '4px' }}><EvidenceChips chips={node.reference_chips} compact archiveIdByUrl={archiveIdByUrl} /></div>
                        ) : (
                          node.reference_chips.map((chip, idx) => (
                            <div key={idx} style={{ color: '#0369a1', marginTop: '2px' }}>
                              • [{chip.source_type}] {chip.title}
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    <button
                      onClick={() => onSelectNode(node)}
                      style={{
                        marginTop: '10px',
                        padding: '4px 10px',
                        background: '#0f172a',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '4px',
                        fontSize: '12px',
                        cursor: 'pointer',
                      }}
                    >
                      세부문제 정보 열기
                    </button>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 파급 영향 섹션 */}
      <section aria-labelledby="impact-heading">
        <h3 id="impact-heading" style={{ fontSize: '17px', color: '#1e293b', borderBottom: '2px solid #93c5fd', paddingBottom: '8px' }}>
          2. 파급 영향 세부문제 ({impacts.length}개)
        </h3>
        <ul style={{ listStyle: 'none', padding: 0, margin: '16px 0 0 0' }}>
          {withGroupHeads(impacts, groups, 'IMPACT').map(({ node, head }) => (
            <li key={node.id} style={{ marginBottom: '12px' }}>
              {head && <p style={groupHeadStyle}>{head}</p>}
              <div
                style={{
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  borderRadius: '6px',
                  padding: '12px',
                }}
              >
                <div style={{ fontWeight: 600, fontSize: '14px', color: '#1e3a8a' }}>
                  <span>[{node.id}]</span> {node.label}
                </div>
                <div style={{ marginTop: '6px', fontSize: '13px', color: '#334155' }}>
                  <p style={{ margin: '4px 0' }}><strong>정의:</strong> {node.description}</p>
                  {getConnectedCauses(node.id).length > 0 && (
                    <p style={{ margin: '4px 0' }}>
                      <strong>이 영향을 낳는 원인:</strong> {getConnectedCauses(node.id).map((c) => `[${c.id}] ${c.label}`).join(', ')}
                    </p>
                  )}
                  {node.intervention ? (
                    <>
                      <p style={{ margin: '4px 0' }}>
                        <strong>과학기술 개입 판정:</strong> {INTERVENTION_META[node.intervention].label}
                      </p>
                      {node.reference_chips.length > 0 && (
                        <div style={{ marginTop: '4px' }}><EvidenceChips chips={node.reference_chips} compact archiveIdByUrl={archiveIdByUrl} /></div>
                      )}
                    </>
                  ) : (
                    <p style={{ margin: '4px 0' }}>
                      <strong>시급성(추정):</strong> {node.urgency_score}점 | <strong>과기 기대(추정):</strong> {node.tech_expectation_score}점
                    </p>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
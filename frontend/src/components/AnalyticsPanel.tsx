// AnalyticsPanel.tsx

import React from 'react';
import { AlertTriangle, TrendingUp, Cpu, FileSearch } from 'lucide-react';
import type { DomainAnalyticsResponse, EvidenceNode } from '../types/analytics';
import { INTERVENTION_META } from '../types/graph';

interface AnalyticsPanelProps {
  analytics: DomainAnalyticsResponse;
  onSelectNodeById: (nodeId: string) => void;
}

// 근거 칩 도메인용 패널: 노드별 근거 집계 + 근거 미발견(갭) 노드
const EvidencePanel: React.FC<AnalyticsPanelProps> = ({ analytics, onSelectNodeById }) => {
  const nodes = analytics.evidence_nodes ?? [];
  const covered = nodes
    .filter((n) => n.intervention !== 'NO_EVIDENCE')
    .sort((a, b) => b.direct_count + b.indirect_count - (a.direct_count + a.indirect_count));
  const gaps = nodes.filter((n) => n.intervention === 'NO_EVIDENCE');
  const count = (k: EvidenceNode['intervention']) => nodes.filter((n) => n.intervention === k).length;
  const rowButton = (n: EvidenceNode, right: React.ReactNode) => (
    <button
      key={n.id}
      onClick={() => onSelectNodeById(n.id)}
      style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, width: '100%',
        textAlign: 'left', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 6,
        padding: '8px 10px', cursor: 'pointer', fontSize: 12, color: '#1e293b',
      }}
    >
      <span><span style={{ color: '#64748b', fontWeight: 700 }}>{n.id}</span> {n.label}</span>
      {right}
    </button>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', fontSize: '12px', color: '#334155' }}>
      {/* 1. 판정 분포 */}
      <section style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <strong style={{ fontSize: '13px', color: '#0f172a', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <FileSearch size={14} color="#0369a1" aria-hidden="true" />
            과학기술 개입 근거 분포
          </strong>
          <span style={{ fontSize: '11px', color: '#64748b' }}>총 {analytics.total_nodes}개 세부문제</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px' }}>
          {(['DIRECT', 'INDIRECT', 'NO_EVIDENCE'] as const).map((k) => (
            <div key={k} style={{ background: '#ffffff', padding: '8px', borderRadius: '6px', border: `1px ${INTERVENTION_META[k].dashed ? 'dashed' : 'solid'} ${INTERVENTION_META[k].border}` }}>
              <span style={{ fontSize: '11px', color: INTERVENTION_META[k].color, display: 'block', fontWeight: 600 }}>{INTERVENTION_META[k].short}</span>
              <strong style={{ fontSize: '15px', color: '#0f172a' }}>{count(k)}</strong>
            </div>
          ))}
        </div>
        {analytics.monitoring_note && (
          <p style={{ margin: '10px 0 0', fontSize: '11px', color: '#64748b', lineHeight: 1.5 }}>{analytics.monitoring_note}</p>
        )}
      </section>

      {/* 2. 근거가 모인 노드 */}
      <section>
        <strong style={{ color: '#0f172a', fontSize: '13px', display: 'block', marginBottom: '8px' }}>근거가 모인 세부문제</strong>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {covered.map((n) =>
            rowButton(
              n,
              <span style={{ fontWeight: 700, color: INTERVENTION_META[n.intervention].color, whiteSpace: 'nowrap' }}>
                직접 {n.direct_count} · 간접 {n.indirect_count}
              </span>,
            ),
          )}
        </div>
      </section>

      {/* 3. 근거 미발견 노드 = 해결 갭 후보 */}
      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#0f172a', fontSize: '13px' }}>
            <AlertTriangle size={14} color="#b45309" aria-hidden="true" />
            근거 미발견 세부문제 (해결 갭 후보)
          </strong>
          <span style={{ fontSize: '11px', color: '#64748b' }}>{gaps.length}개</span>
        </div>
        <p style={{ margin: '0 0 8px', fontSize: '11px', color: '#64748b', lineHeight: 1.5 }}>
          모니터링 자료에서 기술 개입 근거를 아직 찾지 못한 세부문제입니다. 기술 개입이 없다는 뜻은 아닙니다.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {gaps.map((n) => rowButton(n, <span style={{ color: '#64748b', whiteSpace: 'nowrap' }}>{n.node_type === 'CAUSE' ? '원인' : '영향'}</span>))}
        </div>
      </section>
    </div>
  );
};

export const AnalyticsPanel: React.FC<AnalyticsPanelProps> = ({ analytics, onSelectNodeById }) => {
  if (analytics.judgment_basis === 'evidence_chips') {
    return <EvidencePanel analytics={analytics} onSelectNodeById={onSelectNodeById} />;
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', fontSize: '12px', color: '#334155' }}>
      {/* 1. 도메인 진단 평균 지표 */}
      <section style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <strong style={{ fontSize: '13px', color: '#0f172a' }}>도메인 체감 지표 요약</strong>
          <span style={{ fontSize: '11px', color: '#64748b' }}>총 {analytics.total_nodes}개 세부문제</span>
        </div>
        <p style={{ margin: '0 0 10px', fontSize: '11px', color: '#64748b', lineHeight: 1.5 }}>
          아래 점수는 분석자 추정값으로, 근거 자료로 검증되지 않았습니다(파일럿).
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <div style={{ background: '#ffffff', padding: '10px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
            <span style={{ color: '#64748b', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
              <TrendingUp size={13} color="#0369a1" aria-hidden="true" />
              평균 시급성
            </span>
            <strong style={{ color: '#0369a1', fontSize: '15px' }}>{analytics.avg_urgency}점</strong>
          </div>
          <div style={{ background: '#ffffff', padding: '10px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
            <span style={{ color: '#64748b', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
              <Cpu size={13} color="#15803d" aria-hidden="true" />
              과기해결 기대
            </span>
            <strong style={{ color: '#15803d', fontSize: '15px' }}>{analytics.avg_tech_expectation}점</strong>
          </div>
        </div>
      </section>

      {/* 2. 정책-과기 갭(Gap) TOP 3 */}
      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#0f172a', fontSize: '13px' }}>
            <AlertTriangle size={14} color="#b45309" aria-hidden="true" />
            해결 갭(Gap) 우선 세부문제
          </strong>
          <span style={{ fontSize: '10px', color: '#64748b' }}>시급성 - 과기기대</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {analytics.priority_gap_nodes.map((node, index) => (
            <div
              key={node.id}
              onClick={() => onSelectNodeById(node.id)}
              style={{
                background: index === 0 ? '#fffbeb' : '#ffffff',
                border: index === 0 ? '1px solid #fde68a' : '1px solid #e2e8f0',
                padding: '10px 12px',
                borderRadius: '6px',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontWeight: 700, color: index === 0 ? '#b45309' : '#475569' }}>
                  {index + 1}위 · {node.id}
                </span>
                <span style={{ fontWeight: 700, color: '#b45309', fontFamily: 'monospace' }}>
                  Gap {node.gap > 0 ? `+${node.gap.toFixed(2)}` : node.gap.toFixed(2)}
                </span>
              </div>
              <div style={{ color: '#1e293b', fontWeight: 600, marginBottom: '6px' }}>{node.label}</div>

              {/* 최신 언론 키워드 태그 (2026-HYBRID 연계) */}
              {node.trend_keyword && (
                <div style={{ margin: '4px 0 6px 0', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ fontSize: '10px', background: '#eff6ff', color: '#1d4ed8', padding: '2px 6px', borderRadius: '4px', border: '1px solid #bfdbfe' }}>
                    최신 언론 키워드: {node.trend_keyword}
                  </span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748b' }}>
                <span>시급성: {node.urgency_score}점</span>
                <span>과기기대: {node.tech_expectation_score}점</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. 사분면 분류 현황 */}
      <section>
        <strong style={{ color: '#0f172a', fontSize: '13px', display: 'block', marginBottom: '8px' }}>
          사분면 대응 분류 분포
        </strong>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
          {Object.entries(analytics.quadrant_distribution).map(([qKey, qData]) => (
            <div key={qKey} style={{ background: '#f8fafc', padding: '8px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '11px', color: '#64748b', display: 'block' }}>{qKey}</span>
              <strong style={{ fontSize: '13px', color: '#0f172a' }}>{qData.count}개 세부문제</strong>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
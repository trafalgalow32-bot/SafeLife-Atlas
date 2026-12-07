// Explorer.tsx — 도메인 탐색기 (그래프/대체뷰 + 분석 패널). 기존 App 본문을 도메인별로 재사용.

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Zap, Target, BarChart2, Info } from 'lucide-react';
import { fetchDomainGraph, fetchDomainAnalytics } from '../api/client';
import type { DomainGraphResponse, ProblemNodeData } from '../types/graph';
import type { DomainAnalyticsResponse } from '../types/analytics';
import { GraphCanvas, type EdgeMode } from './GraphCanvas';
import { AccessibleView } from './AccessibleView';
import { AnalyticsPanel } from './AnalyticsPanel';
import { EvidenceChips } from './EvidenceChips';
import { INTERVENTION_META, chipCounts, hasEvidence } from '../types/graph';
import { getDomain } from '../data/domains';
import { useArchive, normalizeUrl } from '../api/useArchive';
import { useIsNarrow, VERY_NARROW_MAX } from '../hooks/useIsNarrow';
import { Link } from 'react-router-dom';

// 근거 칩 도메인 범례: 판정 라벨의 뜻을 그래프 바로 위에서 풀어 준다
const LEGEND: { key: 'DIRECT' | 'INDIRECT' | 'NO_EVIDENCE'; desc: string }[] = [
  { key: 'DIRECT', desc: '자료 속 기술이 이 원인·피해를 직접 겨냥' },
  { key: 'INDIRECT', desc: '다른 효과를 거쳐 간접적으로 완화' },
  { key: 'NO_EVIDENCE', desc: '모니터링 자료에서 아직 못 찾음' },
];

const toggleStyle = (active: boolean): CSSProperties => ({
  padding: '6px 14px',
  fontSize: 13,
  fontWeight: 600,
  borderRadius: 6,
  border: '1px solid ' + (active ? '#2563eb' : '#cbd5e1'),
  cursor: 'pointer',
  background: active ? '#2563eb' : '#ffffff',
  color: active ? '#ffffff' : '#475569',
});

export function Explorer({
  domainId,
  initialNodeId,
  fromArchiveId,
  fromRelation = 'evidence',
}: {
  domainId: string;
  initialNodeId?: string;
  // 자료실 상세에서 넘어온 경우: 출처 자료 id와 관계(근거 세부문제 / 거기서 이어지는 영향)
  fromArchiveId?: string;
  fromRelation?: 'evidence' | 'impact';
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [graphData, setGraphData] = useState<DomainGraphResponse | null>(null);
  const [analyticsData, setAnalyticsData] = useState<DomainAnalyticsResponse | null>(null);
  const [selectedNode, setSelectedNode] = useState<ProblemNodeData | null>(null);
  // 아주 좁은 화면(≤400px, 폴드 접은 화면 등)에선 그래프가 읽기 어려워 목록 뷰를 기본으로 연다(베타 피드백 11-30).
  // 첫 진입 때만 정하고, 이후엔 사용자가 고른 뷰를 유지한다.
  const isVeryNarrow = useIsNarrow(VERY_NARROW_MAX);
  const [viewMode, setViewMode] = useState<'graph' | 'accessible'>(() => (isVeryNarrow ? 'accessible' : 'graph'));
  const [activeTab, setActiveTab] = useState<'analytics' | 'node'>('analytics');
  const [error, setError] = useState<string | null>(null);
  const isNarrow = useIsNarrow();
  const domain = getDomain(domainId);
  const groups = domain?.groups;
  // 연결선 토글(묶음 배치 영역만): 기본 = 근거 있는 세부문제끼리, 누르면 전체(베타 피드백 12-01)
  const [edgeMode, setEdgeMode] = useState<EdgeMode>('evidence');

  // 근거 칩 ↔ 자료실 게시글 짝짓기(원문 URL 기준). 짝이 있으면 칩이 '요약 먼저'(게시글)로, 없으면 원문으로.
  const { items: archiveItems } = useArchive();
  const archiveIdByUrl = useMemo(() => {
    const m = new Map<string, number>();
    archiveItems.forEach((a) => {
      if (a.id != null && a.url) m.set(normalizeUrl(a.url), a.id);
    });
    return m;
  }, [archiveItems]);

  // 연결선 통계(토글 옆 안내 문구)
  const edgeStats = useMemo(() => {
    if (!graphData) return { evidence: 0, all: 0 };
    const byId = new Map(graphData.nodes.map((n) => [n.id, n]));
    const evidence = graphData.edges.filter((e) => hasEvidence(byId.get(e.source)) && hasEvidence(byId.get(e.target))).length;
    return { evidence, all: graphData.edges.length };
  }, [graphData]);

  // 선택한 세부문제와 이어진 세부문제(원인이면 영향, 영향이면 원인)
  const connectedNodes = useMemo(() => {
    if (!graphData || !selectedNode) return [];
    const ids = graphData.edges
      .filter((e) => e.source === selectedNode.id || e.target === selectedNode.id)
      .map((e) => (e.source === selectedNode.id ? e.target : e.source));
    return graphData.nodes.filter((n) => ids.includes(n.id));
  }, [graphData, selectedNode]);
  const asideRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setGraphData(null);
    setAnalyticsData(null);
    setSelectedNode(null);
    setError(null);
    Promise.all([fetchDomainGraph(domainId), fetchDomainAnalytics(domainId)])
      .then(([graph, analytics]) => {
        setGraphData(graph);
        setAnalyticsData(analytics);
        // 자료실 상세의 '근거가 된 노드' 링크(?node=)로 들어오면 그 노드를 바로 연다
        const target = initialNodeId ? graph.nodes.find((n) => n.id === initialNodeId) : undefined;
        if (target) {
          setSelectedNode(target);
          setActiveTab('node');
          // 자료실에서 넘어왔으면 페이지 위쪽(영역 정의)이 아니라 탐색기로 바로 데려간다
          if (fromArchiveId) {
            requestAnimationFrame(() => rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
          }
        }
      })
      .catch((err) => setError(err.message));
  }, [domainId, initialNodeId, fromArchiveId]);

  const handleSelectNode = (node: ProblemNodeData | null) => {
    setSelectedNode(node);
    if (node) {
      setActiveTab('node');
      // 모바일에선 패널이 그래프 아래에 있으므로 선택 즉시 패널로 스크롤
      if (isNarrow) {
        requestAnimationFrame(() => asideRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      }
    }
  };

  const handleSelectNodeById = (nodeId: string) => {
    if (!graphData) return;
    const target = graphData.nodes.find((n) => n.id === nodeId);
    if (target) {
      handleSelectNode(target);
    }
  };

  // 출처 자료(자료실 상세에서 넘어온 경우)
  const fromItem = fromArchiveId ? archiveItems.find((a) => String(a.id) === fromArchiveId) : undefined;
  const fromTitle = fromItem ? (fromItem.title.length > 40 ? fromItem.title.slice(0, 40) + '…' : fromItem.title) : '';
  const onArrivalNode = !!selectedNode && selectedNode.id === initialNodeId;

  return (
    <div
      ref={rootRef}
      style={{
        scrollMarginTop: 16,
        display: 'flex',
        flexDirection: 'column',
        height: isNarrow ? 'auto' : '78vh',
        minHeight: isNarrow ? undefined : 560,
        border: '1px solid #e2e8f0',
        borderRadius: 12,
        overflow: 'hidden',
        background: '#ffffff',
      }}
    >
      {/* 자료실에서 넘어온 경우: 어디서 왔고 지금 무엇을 보는지 */}
      {fromItem && (
        <div
          role="status"
          style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '10px 16px', borderBottom: '1px solid #99f6e4', background: '#f0fdfa', fontSize: 14, color: '#134e4a', lineHeight: 1.6 }}
        >
          <span>
            <span aria-hidden="true">📄 </span>
            자료 「{fromTitle}」
            {onArrivalNode && selectedNode ? (
              <>
                {fromRelation === 'impact' ? '의 근거 세부문제에서 이어지는 영향: ' : '의 근거가 된 세부문제: '}
                <strong>{selectedNode.id} {selectedNode.label}</strong>
              </>
            ) : (
              '에서 넘어왔어요.'
            )}
          </span>
          <Link to={`/archive/${fromItem.id}`} style={{ fontSize: 13, fontWeight: 600, color: '#0f766e', whiteSpace: 'nowrap' }}>
            ← 자료로 돌아가기
          </Link>
        </div>
      )}

      {/* 결론 먼저: 이 그래프가 말하는 것(대표 영역) */}
      {domain?.headline && (
        <div style={{ padding: '12px 16px', borderBottom: '1px solid #e2e8f0', background: '#ffffff' }}>
          <p style={{ margin: 0, padding: '2px 0 2px 12px', borderLeft: '3px solid #0f766e', fontSize: 15, fontWeight: 600, color: '#0f172a', lineHeight: 1.6 }}>
            {domain.headline}
          </p>
          {domain.headlineNote && (
            <p style={{ margin: '4px 0 0 15px', fontSize: 12, color: '#475569' }}>{domain.headlineNote}</p>
          )}
        </div>
      )}

      {/* 툴바: 뷰 전환 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, padding: '10px 14px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>
            {viewMode === 'graph'
              ? `👇 세부문제 칸을 누르면 ${isNarrow ? '아래에' : '오른쪽에'} 세부 설명과 근거 자료가 열립니다.`
              : `항목을 펼치거나 선택하면 ${isNarrow ? '아래에' : '오른쪽에'} 세부 설명과 근거 자료가 열립니다.`}
          </span>
          {graphData?.judgment_basis === 'evidence_chips' && (
            <ul aria-label="과학기술 개입 판정 범례" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px', listStyle: 'none', margin: 0, padding: 0, fontSize: 12, color: '#475569' }}>
              {LEGEND.map(({ key, desc }) => {
                const m = INTERVENTION_META[key];
                return (
                  <li key={key} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <span aria-hidden="true" style={{ width: 12, height: 12, borderRadius: 3, background: m.bg, border: `1.5px ${m.dashed ? 'dashed' : 'solid'} ${m.border}` }} />
                    <strong style={{ color: m.color }}>{m.short}</strong> = {desc}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div role="group" aria-label="화면 표시 방식 선택" style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setViewMode('graph')} aria-pressed={viewMode === 'graph'} style={toggleStyle(viewMode === 'graph')}>
            그래프로 보기
          </button>
          <button onClick={() => setViewMode('accessible')} aria-pressed={viewMode === 'accessible'} style={toggleStyle(viewMode === 'accessible')}>
            목록으로 보기 (텍스트)
          </button>
        </div>
      </div>

      {/* 본문: 그래프/대체뷰 + 우측 분석 패널 */}
      <div style={{ display: 'flex', flexDirection: isNarrow ? 'column' : 'row', flex: 1, position: 'relative', minHeight: 0 }}>
        {error && (
          <div style={{ position: 'absolute', top: 20, left: 20, zIndex: 50, background: '#fee2e2', color: '#dc2626', padding: '10px 16px', borderRadius: 6 }}>
            {error} (FastAPI 서버 상태 확인 필요)
          </div>
        )}

        <main
          style={{
            // 모바일: 패널 아래로 쌓이므로 그래프 영역에 확정 높이를 준다(#004 재발 방지)
            flex: isNarrow ? 'none' : 1,
            height: isNarrow ? (viewMode === 'graph' ? '62vh' : '70vh') : undefined,
            minHeight: isNarrow ? 380 : 0,
            display: 'flex',
            flexDirection: 'column',
            minWidth: 0,
            position: 'relative',
            background: viewMode === 'graph' ? '#0b1120' : '#ffffff',
          }}
        >
          {/* 연결선 토글: 툴바 한 줄을 줄이고 그래프 바로 위에 둔다(12-01 Gemini 리뷰: 그래프 면적 확보) */}
          {graphData && groups && viewMode === 'graph' && (
            <div
              style={{
                position: 'absolute', top: 10, left: 10, right: 10, zIndex: 5, pointerEvents: 'none',
                display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, fontSize: 12, color: '#475569',
              }}
            >
              <span aria-live="polite" style={{ background: 'rgba(255,255,255,0.92)', padding: '3px 8px', borderRadius: 6, pointerEvents: 'auto' }}>
                {selectedNode
                  ? `연결선: [${selectedNode.id}] ${selectedNode.label}에 이어진 선만 표시 중`
                  : edgeMode === 'evidence'
                    ? `연결선: 근거 있는 세부문제끼리 ${edgeStats.evidence}개 표시 중 (전체 ${edgeStats.all}개)`
                    : `연결선: 전체 ${edgeStats.all}개 표시 중`}
              </span>
              <button
                onClick={() => {
                  if (selectedNode) {
                    setSelectedNode(null);
                    setActiveTab('analytics');
                    return;
                  }
                  setEdgeMode((m) => (m === 'evidence' ? 'all' : 'evidence'));
                }}
                style={{ padding: '4px 10px', fontSize: 12, fontWeight: 600, borderRadius: 6, border: '1px solid #0f766e', background: '#ffffff', color: '#0f766e', cursor: 'pointer', pointerEvents: 'auto' }}
              >
                {selectedNode ? '선택 해제' : edgeMode === 'evidence' ? '전체 연결 보기' : '근거 있는 세부문제끼리 보기'}
              </button>
            </div>
          )}
          {graphData &&
            (viewMode === 'graph' ? (
              <GraphCanvas
                nodesData={graphData.nodes}
                edgesData={graphData.edges}
                onNodeClick={handleSelectNode}
                groups={groups}
                edgeMode={edgeMode}
                selectedId={selectedNode?.id ?? null}
                onPaneClick={() => {
                  // 빈 곳을 누르면 선택 해제(12-01 Gemini 리뷰: prop만 있고 연결 누락이었음)
                  if (selectedNode) {
                    setSelectedNode(null);
                    setActiveTab('analytics');
                  }
                }}
              />
            ) : (
              <AccessibleView
                nodesData={graphData.nodes}
                edgesData={graphData.edges}
                onSelectNode={handleSelectNode}
                groups={groups}
                archiveIdByUrl={archiveIdByUrl}
              />
            ))}
        </main>

        <aside
          ref={asideRef}
          role="complementary"
          aria-label="문제 분석 및 세부 정보"
          style={{
            width: isNarrow ? '100%' : 380,
            background: '#ffffff',
            borderLeft: isNarrow ? 'none' : '1px solid #e2e8f0',
            borderTop: isNarrow ? '1px solid #e2e8f0' : 'none',
            display: 'flex',
            flexDirection: 'column',
            scrollMarginTop: 12,
          }}
        >
          <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
            <button
              onClick={() => setActiveTab('analytics')}
              style={{
                flex: 1, padding: '12px 0', fontSize: 13, fontWeight: 700, border: 'none',
                borderBottom: activeTab === 'analytics' ? '2px solid #2563eb' : '2px solid transparent',
                background: 'transparent', color: activeTab === 'analytics' ? '#2563eb' : '#64748b',
                cursor: 'pointer', display: 'inline-flex', justifyContent: 'center', alignItems: 'center', gap: 6,
              }}
            >
              <BarChart2 size={15} /> 종합 분석
            </button>
            <button
              onClick={() => setActiveTab('node')}
              style={{
                flex: 1, padding: '12px 0', fontSize: 13, fontWeight: 700, border: 'none',
                borderBottom: activeTab === 'node' ? '2px solid #2563eb' : '2px solid transparent',
                background: 'transparent', color: activeTab === 'node' ? '#2563eb' : '#64748b',
                cursor: 'pointer', display: 'inline-flex', justifyContent: 'center', alignItems: 'center', gap: 6,
              }}
            >
              <Info size={15} /> 세부문제 정보 {selectedNode ? `(${selectedNode.id})` : ''}
            </button>
          </div>

          <div style={{ flex: 1, padding: 20, overflowY: 'auto' }}>
            {activeTab === 'analytics' && analyticsData && (
              <AnalyticsPanel analytics={analyticsData} onSelectNodeById={handleSelectNodeById} />
            )}

            {activeTab === 'node' &&
              (selectedNode ? (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 700,
                        padding: '3px 8px', borderRadius: 4,
                        background: selectedNode.node_type === 'CAUSE' ? '#fef2f2' : '#eff6ff',
                        color: selectedNode.node_type === 'CAUSE' ? '#b91c1c' : '#1d4ed8',
                        border: selectedNode.node_type === 'CAUSE' ? '1px solid #fecaca' : '1px solid #bfdbfe',
                      }}
                    >
                      {selectedNode.node_type === 'CAUSE' ? <Zap size={13} aria-hidden="true" /> : <Target size={13} aria-hidden="true" />}
                      {selectedNode.node_type === 'CAUSE' ? '발생 원인' : '파급 영향'}
                    </span>
                    <button
                      onClick={() => setSelectedNode(null)}
                      aria-label="상세 정보 닫기"
                      style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 18, color: '#64748b' }}
                    >
                      ✕
                    </button>
                  </div>

                  <h2 style={{ fontSize: 16, fontWeight: 700, marginTop: 14, marginBottom: 8, color: '#0f172a', lineHeight: 1.4 }}>
                    [{selectedNode.id}] {selectedNode.label}
                  </h2>
                  <p style={{ fontSize: 13, color: '#334155', lineHeight: 1.6, margin: '8px 0 16px 0' }}>
                    {selectedNode.description}
                  </p>

                  {/* 그래프의 선을 글로도: 이어진 세부문제(베타 피드백 12-01 — 그래프와 글 설명의 연결) */}
                  {connectedNodes.length > 0 && (
                    <div style={{ marginBottom: 16 }}>
                      <strong style={{ fontSize: 13, color: '#0f172a', display: 'block', marginBottom: 6 }}>
                        {selectedNode.node_type === 'CAUSE' ? '이 원인이 이어지는 영향' : '이 영향을 낳는 원인'} ({connectedNodes.length})
                      </strong>
                      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {connectedNodes.map((n) => {
                          const m = n.intervention ? INTERVENTION_META[n.intervention] : null;
                          return (
                            <li key={n.id}>
                              <button
                                onClick={() => handleSelectNode(n)}
                                style={{
                                  width: '100%', textAlign: 'left', padding: '7px 10px', borderRadius: 6, cursor: 'pointer',
                                  background: '#ffffff', border: `1px ${m?.dashed ? 'dashed' : 'solid'} ${m ? m.border : '#cbd5e1'}`,
                                  fontSize: 13, color: '#0f172a', display: 'flex', justifyContent: 'space-between', gap: 8,
                                }}
                              >
                                <span>[{n.id}] {n.label}</span>
                                {m && <span style={{ fontSize: 11, fontWeight: 700, color: m.color, whiteSpace: 'nowrap' }}>{m.short}</span>}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                      <p style={{ fontSize: 11, color: '#64748b', margin: '6px 0 0' }}>
                        연결은 보고서의 원인·영향 분류를 바탕으로 한 분석자 추론입니다.
                      </p>
                    </div>
                  )}

                  {selectedNode.trend_keyword && (
                    <div style={{ marginBottom: 16, padding: '8px 10px', background: '#eff6ff', borderRadius: 6, border: '1px solid #bfdbfe' }}>
                      <span style={{ fontSize: 11, color: '#1e40af', fontWeight: 600, display: 'block', marginBottom: 2 }}>
                        2024~2026 빅카인즈 최신 키워드
                      </span>
                      <span style={{ fontSize: 12, color: '#1d4ed8', fontWeight: 700 }}>{selectedNode.trend_keyword}</span>
                    </div>
                  )}

                  <hr style={{ margin: '14px 0', border: 'none', borderTop: '1px solid #e2e8f0' }} />

                  {selectedNode.intervention ? (
                    /* 근거 칩 도메인: 모니터링 근거 기반 판정 */
                    (() => {
                      const meta = INTERVENTION_META[selectedNode.intervention];
                      const c = chipCounts(selectedNode);
                      return (
                        <div style={{ background: meta.bg, padding: 12, borderRadius: 8, border: `1px ${meta.dashed ? 'dashed' : 'solid'} ${meta.border}` }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
                            <span style={{ color: '#475569', fontWeight: 600 }}>과학기술 개입 판정</span>
                            <strong style={{ color: meta.color, fontSize: 14 }}>{meta.label}</strong>
                          </div>
                          <p style={{ fontSize: 12, color: '#475569', margin: '8px 0 0', lineHeight: 1.5 }}>
                            {selectedNode.intervention === 'NO_EVIDENCE'
                              ? '모니터링한 부처 보도자료에서 이 문제를 겨냥한 기술 개입 근거를 아직 찾지 못했습니다. 기술 개입이 없다는 뜻은 아닙니다.'
                              : `근거 자료 ${c.direct + c.indirect}건 (직접 ${c.direct} · 간접 ${c.indirect}). 판정은 아래 원문 근거에서 자동 계산됩니다.`}
                          </p>
                        </div>
                      );
                    })()
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
                        <span style={{ color: '#475569', fontWeight: 600 }}>시급성 점수</span>
                        <strong style={{ color: '#0369a1', fontSize: 14 }}>{selectedNode.urgency_score}점</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
                        <span style={{ color: '#475569', fontWeight: 600 }}>과기 해결 기대</span>
                        <strong style={{ color: '#15803d', fontSize: 14 }}>{selectedNode.tech_expectation_score}점</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, paddingTop: 6, borderTop: '1px solid #e2e8f0' }}>
                        <span style={{ color: '#475569', fontWeight: 600 }}>대응 사분면</span>
                        <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 700, fontFamily: 'monospace', background: '#0f172a', color: '#ffffff' }}>
                          {selectedNode.quadrant}
                        </span>
                      </div>
                      <p style={{ fontSize: 12, color: '#64748b', margin: 0, lineHeight: 1.5 }}>
                        파일럿 도메인의 점수·사분면은 분석자 추정값으로, 근거 자료로 검증되지 않았습니다.
                      </p>
                    </div>
                  )}

                  {selectedNode.reference_chips && selectedNode.reference_chips.length > 0 && (
                    <div style={{ marginTop: 20 }}>
                      <strong style={{ fontSize: 13, color: '#0f172a', display: 'block', marginBottom: 8 }}>
                        {selectedNode.intervention ? '근거 자료 (부처 보도자료)' : '관련 성과 및 브리프 레퍼런스'}
                      </strong>
                      {selectedNode.intervention ? (
                        <EvidenceChips chips={selectedNode.reference_chips} archiveIdByUrl={archiveIdByUrl} />
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          {selectedNode.reference_chips.map((chip, idx) => (
                            <div key={idx} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '10px 12px', borderRadius: 6, fontSize: 12 }}>
                              <div style={{ color: '#0369a1', fontWeight: 700, marginBottom: 2 }}>[{chip.source_type}]</div>
                              <div style={{ color: '#1e293b', lineHeight: 1.4 }}>{chip.title}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ textAlign: 'center', color: '#64748b', marginTop: 60, fontSize: 13 }}>
                  그래프 캔버스에서 확인하고 싶은 세부문제를 선택해 주세요.
                </div>
              ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

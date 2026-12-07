// ArchiveDetailPage.tsx — 자료실 게시물 상세 (/archive/:id)
//
// 원본(KISTEP 사회문제해결플랫폼 '알림') 상세 구조를 계승: 본문 + "※ 자세한 내용은 원문 URL을…" + 기관 게시판 링크.
// 차이: 원본은 본문에 원문 첫 페이지 이미지를 수작업으로 붙였지만, 본 플랫폼은 2~3줄 텍스트 요약으로 대체
// (스크린리더로 읽히고, 일괄등록만으로 게시가 끝남). 태그는 원본의 4단(분야›영역›하위 키워드›해시태그)을 따르고,
// 본 플랫폼 고유로 '근거가 된 노드'를 탐색기와 서로 잇는다.

import { useEffect, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, TriangleAlert, Stethoscope, Clock, House, Cpu, CalendarRange, Layers, Bot, Users, Package, Banknote } from 'lucide-react';
import { useArchive, normalizeUrl } from '../api/useArchive';
import { fetchDomainGraph } from '../api/client';
import { AREA_DOMAIN, parseNodeIds, splitTags } from '../data/taxonomy';
import { ARCHIVE_EXTRAS, type KeyFigure } from '../data/archiveExtras';

// 요약 강조: [[…]] 청록(갖춰진 것·대응), {{…}} 주황(부족·격차)
function renderRich(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[\[(.+?)\]\]|\{\{(.+?)\}\}/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const teal = m[1] !== undefined;
    out.push(
      <mark
        key={k++}
        style={{
          background: teal ? '#e6f4f2' : '#fdf0e1',
          color: teal ? '#0f5156' : '#92400e',
          fontWeight: 700,
          padding: '0 3px',
          borderRadius: 3,
        }}
      >
        {teal ? m[1] : m[2]}
      </mark>
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const FIGURE_ICON = {
  map: MapPin, alert: TriangleAlert, clinic: Stethoscope, clock: Clock, home: House,
  cpu: Cpu, calendar: CalendarRange, layers: Layers, robot: Bot, users: Users, package: Package, money: Banknote,
};

function FigureStrip({ figures, source }: { figures: KeyFigure[]; source?: string }) {
  return (
    <section aria-labelledby="fig-h" style={{ padding: '6px 0 22px' }}>
      <h2 id="fig-h" style={{ fontSize: 15, fontWeight: 700, margin: '0 0 12px' }}>숫자로 보기</h2>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '18px 22px' }}>
        {figures.map((f) => {
          const Icon = FIGURE_ICON[f.icon];
          const amber = f.tone === 'amber';
          return (
            <li key={f.label} style={{ borderTop: `2px solid ${amber ? '#d97706' : '#0d9488'}`, paddingTop: 12 }}>
              <Icon size={22} aria-hidden="true" color={amber ? '#92400e' : '#0f5156'} />
              <p style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', margin: '6px 0 2px', lineHeight: 1.15 }}>{f.value}</p>
              <p style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', margin: '0 0 4px' }}>{f.label}</p>
              {f.desc && <p style={{ fontSize: 13, color: '#475569', margin: 0, lineHeight: 1.55 }}>{f.desc}</p>}
            </li>
          );
        })}
      </ul>
      {source && <p style={{ fontSize: 12, color: '#64748b', margin: '12px 0 0' }}>출처: {source}</p>}
    </section>
  );
}

const wrap: React.CSSProperties = { maxWidth: 880, margin: '0 auto', padding: '28px 24px 56px' };

function Tag({ text, tone }: { text: string; tone: 'field' | 'area' | 'sub' | 'hash' }) {
  const palette = {
    field: { bg: '#0f172a', fg: '#fff', bd: '#0f172a' },
    area: { bg: '#fffbeb', fg: '#92400e', bd: '#fcd34d' },
    sub: { bg: '#f1f5f9', fg: '#334155', bd: '#e2e8f0' },
    hash: { bg: '#fff', fg: '#475569', bd: '#e2e8f0' },
  }[tone];
  return (
    <li style={{ fontSize: 12, fontWeight: tone === 'hash' ? 500 : 600, padding: '4px 10px', borderRadius: 999, background: palette.bg, color: palette.fg, border: `1px solid ${palette.bd}` }}>
      #{text}
    </li>
  );
}

export default function ArchiveDetailPage() {
  const { id } = useParams();
  const { items, loading } = useArchive();
  const item = items.find((i) => String(i.id) === id);

  const domainId = item?.area ? AREA_DOMAIN[item.area] : undefined;
  const nodes = parseNodeIds(item?.node_ids);
  const [labels, setLabels] = useState<Record<string, string>>({});
  // 근거 세부문제가 원인이면 그 원인이 이어지는 영향도 보여 준다(맥락 미리보기)
  const [impactsOf, setImpactsOf] = useState<Record<string, { id: string; label: string }[]>>({});
  const extra = item?.url ? ARCHIVE_EXTRAS[normalizeUrl(item.url)] : undefined;

  useEffect(() => {
    if (!domainId || nodes.length === 0) return;
    let active = true;
    fetchDomainGraph(domainId)
      .then((g) => {
        if (!active) return;
        const lab = Object.fromEntries(g.nodes.map((n) => [n.id, n.label]));
        setLabels(lab);
        const imp: Record<string, { id: string; label: string }[]> = {};
        g.edges.forEach((e) => {
          (imp[e.source] = imp[e.source] ?? []).push({ id: e.target, label: lab[e.target] ?? '' });
        });
        setImpactsOf(imp);
      })
      .catch(() => { /* 라벨 없이 ID만 표시 */ });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [domainId, item?.node_ids]);

  if (loading && !item) {
    return <section style={wrap}><p style={{ color: '#64748b' }}>자료를 불러오는 중입니다…</p></section>;
  }
  if (!item) {
    return (
      <section style={wrap}>
        <h1 style={{ fontSize: 22, margin: '0 0 8px' }}>자료를 찾을 수 없습니다</h1>
        <p style={{ color: '#475569', margin: '0 0 16px' }}>게시가 내려갔거나 주소가 잘못되었을 수 있습니다.</p>
        <Link to="/archive" style={{ color: '#b45309', fontWeight: 600 }}>← 자료실 목록으로</Link>
      </section>
    );
  }

  const subs = splitTags(item.sub_keywords);
  const hashes = splitTags(item.hashtags);

  return (
    <article style={wrap}>
      <nav aria-label="위치" style={{ fontSize: 13, color: '#64748b', marginBottom: 14 }}>
        <Link to="/archive" style={{ color: '#475569' }}>자료실</Link> <span aria-hidden="true">›</span> 자료 상세
      </nav>

      <header style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: 18 }}>
        {item.kind && (
          <span style={{ display: 'inline-block', fontSize: 12, fontWeight: 700, color: '#b45309', background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 6, padding: '2px 8px', marginBottom: 10 }}>
            {item.kind}
          </span>
        )}
        <h1 style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.4, margin: 0 }}>{item.title}</h1>
        <dl style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 20px', margin: '12px 0 0', fontSize: 13, color: '#475569' }}>
          <div style={{ display: 'flex', gap: 6 }}><dt style={{ color: '#64748b' }}>발행기관</dt><dd style={{ margin: 0, fontWeight: 600 }}>{item.org}</dd></div>
          <div style={{ display: 'flex', gap: 6 }}><dt style={{ color: '#64748b' }}>발행</dt><dd style={{ margin: 0 }}>{item.date}</dd></div>
          <div style={{ display: 'flex', gap: 6 }}><dt style={{ color: '#64748b' }}>라이선스</dt><dd style={{ margin: 0 }}>공공누리 {item.license}</dd></div>
        </dl>
      </header>

      <section aria-labelledby="sum-h" style={{ padding: '22px 0' }}>
        <h2 id="sum-h" style={{ fontSize: 15, fontWeight: 700, margin: '0 0 10px' }}>요약</h2>
        {item.summary || extra?.richSummary ? (
          <>
            <p style={{ fontSize: extra?.richSummary ? 17 : 15, lineHeight: 1.8, color: '#1e293b', margin: 0, whiteSpace: 'pre-line' }}>
              {extra?.richSummary ? renderRich(extra.richSummary) : item.summary}
            </p>
            {/* 요약 작성 방식 공개(12-01 결정): 요약 먼저, 원문은 근거 — 요약은 AI 초안을 운영자가 원문과 대조해 검수한다 */}
            <p style={{ fontSize: 12, color: '#475569', margin: '8px 0 0' }}>
              요약 작성: AI 초안 · 운영자 원문 대조 검수
            </p>
          </>
        ) : (
          <p style={{ fontSize: 14, color: '#64748b', margin: 0 }}>요약이 아직 등록되지 않았습니다.</p>
        )}
        <p style={{ fontSize: 13, color: '#475569', margin: '16px 0 0' }}>
          ※ 자세한 내용은 원문 URL을 참고해 주시기 바랍니다.
        </p>
        {item.url && (
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 12, fontSize: 14, fontWeight: 600, color: '#fff', background: '#0f172a', borderRadius: 8, padding: '10px 16px', textDecoration: 'none' }}
          >
            원문 보기 ↗<span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}> ({item.org}, 새 창)</span>
          </a>
        )}
      </section>

      {extra?.figures && extra.figures.length > 0 && <FigureStrip figures={extra.figures} source={extra.figuresSource} />}

      {extra?.image && (
        <figure style={{ margin: '0 auto 22px', maxWidth: 640 }}>
          <img
            src={extra.image.src}
            alt={extra.image.alt}
            width={extra.image.width}
            height={extra.image.height}
            loading="lazy"
            style={{ display: 'block', width: '100%', height: 'auto', borderRadius: 8, background: '#f8fafc' }}
          />
          <figcaption style={{ fontSize: 12, color: '#64748b', marginTop: 8 }}>
            AI로 생성한 개념 일러스트입니다. 실제 데이터나 지역을 나타내지 않습니다.
          </figcaption>
        </figure>
      )}

      {(item.field || item.area || subs.length > 0 || hashes.length > 0) && (
        <section aria-labelledby="tag-h" style={{ padding: '18px 0', borderTop: '1px solid #f1f5f9' }}>
          <h2 id="tag-h" style={{ fontSize: 15, fontWeight: 700, margin: '0 0 10px' }}>태그</h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <Tag text={item.field} tone="field" />
            {item.area && <Tag text={item.area} tone="area" />}
            {subs.map((t) => <Tag key={`s-${t}`} text={t} tone="sub" />)}
            {hashes.map((t) => <Tag key={`h-${t}`} text={t} tone="hash" />)}
          </ul>
          <p style={{ fontSize: 12, color: '#64748b', margin: '10px 0 0' }}>분야 › 영역 › 하위 사회문제 키워드 › 일반 해시태그 순</p>
        </section>
      )}

      {nodes.length > 0 && (
        <section aria-labelledby="node-h" style={{ padding: '18px 0', borderTop: '1px solid #f1f5f9' }}>
          <h2 id="node-h" style={{ fontSize: 15, fontWeight: 700, margin: '0 0 6px' }}>이 자료가 근거가 된 세부문제</h2>
          <p style={{ fontSize: 13, color: '#475569', margin: '0 0 12px' }}>
            탐색기에서 이 자료는 아래 원인·영향 세부문제의 ‘기술 개입 근거’로 쓰였습니다.
          </p>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8 }}>
            {nodes.map((n) => {
              const text = `[${n.id}] ${labels[n.id] ?? ''}`.trim();
              return (
                <li key={n.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 14 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: n.indirect ? '#fffbeb' : '#f0fdf4', color: n.indirect ? '#b45309' : '#15803d', border: `1px solid ${n.indirect ? '#f59e0b' : '#22c55e'}` }}>
                    {n.indirect ? '간접' : '직접'}
                  </span>
                  <div>
                    {domainId ? (
                      <Link to={`/domain/${domainId}?node=${encodeURIComponent(n.id)}&from=${item.id}`} style={{ color: '#0f172a' }}>{text}</Link>
                    ) : (
                      <span>{text}</span>
                    )}
                    {impactsOf[n.id] && impactsOf[n.id].length > 0 && (
                      <p style={{ fontSize: 13, color: '#475569', margin: '3px 0 0' }}>
                        → 이어지는 영향:{' '}
                        {impactsOf[n.id].map((x, i) => (
                          <span key={x.id}>
                            {i > 0 && ', '}
                            {domainId ? (
                              <Link to={`/domain/${domainId}?node=${encodeURIComponent(x.id)}&from=${item.id}&rel=impact`} style={{ color: '#475569' }}>{x.id} {x.label}</Link>
                            ) : (
                              `${x.id} ${x.label}`
                            )}
                          </span>
                        ))}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <footer style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid #e2e8f0', fontSize: 12, color: '#64748b' }}>
        출처: {item.org} · 공공누리 {item.license} · 본 페이지의 요약·태그는 본 플랫폼이 작성했습니다.
        <div style={{ marginTop: 14 }}>
          <Link to="/archive" style={{ color: '#b45309', fontWeight: 600, fontSize: 13 }}>← 자료실 목록으로</Link>
        </div>
      </footer>
    </article>
  );
}

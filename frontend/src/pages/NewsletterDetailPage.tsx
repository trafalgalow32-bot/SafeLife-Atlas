// NewsletterDetailPage.tsx — 뉴스레터 본문(12-01 개편): 질문·한 줄 답 → ① 흐름(자료실 게시글로 연결) → ② 데이터 한 장(막대) → ③ 근거 지도 빈칸(타일) → 마무리 → 발행·출처.
// 자료실과 역할 분리: 자료 1건 풀어쓰기는 자료실이, 여러 건 엮기·해석은 뉴스레터가 맡는다. 해석 부분은 '분석자 해석'으로 표기.

import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getNewsletter, type EvidenceLevel, type GapTile } from '../data/newsletters';
import { getDomain } from '../data/domains';
import { useArchive, normalizeUrl } from '../api/useArchive';

const INK = '#0f172a';
const SUB = '#475569';
const TEAL = '#0f766e';
const body = { fontSize: 16, lineHeight: 1.8, color: '#334155', margin: '10px 0 0' } as const;
const h2 = { fontSize: 21, lineHeight: 1.4, fontWeight: 700, margin: 0, color: INK } as const;
const srOnly = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' } as const;

const Badge = ({ children }: { children: string }) => (
  <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 6, background: '#fffbeb', color: '#92400e', border: '1px solid #fcd34d', whiteSpace: 'nowrap' }}>
    {children}
  </span>
);

const LEVEL: Record<EvidenceLevel, { mark: string; name: string; bg: string; fg: string; border: string }> = {
  direct: { mark: '○', name: '직접 근거', bg: TEAL, fg: '#ffffff', border: TEAL },
  indirect: { mark: '△', name: '간접 근거', bg: '#ccfbf1', fg: '#115e59', border: '#5eead4' },
  none: { mark: '✗', name: '근거 미발견', bg: '#f1f5f9', fg: SUB, border: '#cbd5e1' },
};

// 탐색기 범례(Explorer LEGEND)와 같은 뜻 — 뉴스레터만 읽는 사람도 볼 수 있게
const LEVEL_DESC: Record<EvidenceLevel, string> = {
  direct: '자료 속 기술이 이 원인·피해를 직접 겨냥',
  indirect: '다른 효과를 거쳐 간접적으로 완화',
  none: '모니터링 자료에서 아직 못 찾음',
};

function Tiles({ title, tiles }: { title: string; tiles: GapTile[] }) {
  return (
    <div style={{ marginTop: 14 }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: SUB }}>{title}</div>
      <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(132px, 1fr))', gap: 6 }}>
        {tiles.map((t) => {
          const l = LEVEL[t.level];
          return (
            <li key={t.label} style={{ background: l.bg, color: l.fg, border: `1px solid ${l.border}`, borderRadius: 8, padding: '8px 10px', fontSize: 13, lineHeight: 1.4, fontWeight: t.level === 'none' ? 500 : 700 }}>
              <span aria-hidden="true">{l.mark} </span>
              {t.label}
              <span style={srOnly}> ({l.name})</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function NewsletterDetailPage() {
  const { id } = useParams<{ id: string }>();
  const n = id ? getNewsletter(id) : undefined;
  const { items } = useArchive();
  const idByUrl = useMemo(() => {
    const m = new Map<string, number>();
    for (const a of items) if (a.id != null && a.url) m.set(normalizeUrl(a.url), a.id);
    return m;
  }, [items]);

  if (!n) {
    return (
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '48px 24px' }}>
        <p style={{ color: SUB }}>요청하신 뉴스레터를 찾을 수 없습니다.</p>
        <Link to="/newsletter" style={{ color: '#b45309', fontWeight: 600, textDecoration: 'none' }}>← 뉴스레터 목록</Link>
      </div>
    );
  }

  const domain = getDomain(n.domainId);
  // 자료실 게시글이 있으면 게시글로(요약 먼저), 없으면 원문으로
  const RefLink = ({ url, children }: { url: string; children: React.ReactNode }) => {
    const aid = idByUrl.get(normalizeUrl(url));
    return aid != null ? (
      <Link to={`/archive/${aid}`} style={{ color: INK, textDecoration: 'underline', textUnderlineOffset: 3, textDecorationColor: '#94a3b8' }}>{children}</Link>
    ) : (
      <a href={url} target="_blank" rel="noreferrer" style={{ color: INK, textDecoration: 'underline', textUnderlineOffset: 3, textDecorationColor: '#94a3b8' }}>
        {children} ↗<span style={srOnly}> (원문, 새 창)</span>
      </a>
    );
  };
  const all = [...n.gaps.causes, ...n.gaps.effects];
  const count = (l: EvidenceLevel) => all.filter((t) => t.level === l).length;
  const max = 100;

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '20px 24px 56px' }}>
      <div style={{ fontSize: 13, color: '#64748b', marginBottom: 16 }}>
        <Link to="/" style={{ color: '#64748b', textDecoration: 'none' }}>홈</Link> /{' '}
        <Link to="/newsletter" style={{ color: '#64748b', textDecoration: 'none' }}>뉴스레터</Link> /{' '}
        <span style={{ color: SUB }}>{n.issueLabel}</span>
      </div>

      <article style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: '32px 28px' }}>
        <header>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', fontSize: 13 }}>
            <span style={{ fontWeight: 600, color: '#b45309' }}>{n.issueLabel}</span>
            <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 6, background: '#f1f5f9', color: SUB }}>{n.areaLabel}</span>
          </div>
          <h1 style={{ fontSize: 28, lineHeight: 1.35, fontWeight: 700, margin: '12px 0 0', letterSpacing: '-0.02em', color: INK }}>
            {n.title} {n.titleEmoji && <span aria-hidden="true">{n.titleEmoji}</span>}
          </h1>
          <p style={{ ...body, color: SUB, marginTop: 14 }}>{n.preview}</p>
        </header>

        {/* 질문 + 한 줄 답 */}
        <section aria-labelledby="nl-q" style={{ marginTop: 28, background: '#f8fafc', border: '1px solid #e2e8f0', borderLeft: `4px solid ${TEAL}`, borderRadius: 12, padding: '18px 20px' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: TEAL }}>이번 호 질문</div>
          <h2 id="nl-q" style={{ ...h2, fontSize: 19, marginTop: 6 }}>{n.question}</h2>
          <p style={{ ...body, marginTop: 12 }}>{n.answer}</p>
          <div style={{ marginTop: 10 }}><Badge>분석자 해석</Badge></div>
        </section>

        {/* ① 흐름 */}
        <section aria-labelledby="nl-1" style={{ marginTop: 40 }}>
          <h2 id="nl-1" style={h2}>① {n.timeline.heading}</h2>
          <p style={{ ...body, fontSize: 14, color: SUB }}>제목을 누르면 자료실 게시글(요약·원문 링크)로 이동해요.</p>
          <ol style={{ listStyle: 'none', padding: 0, margin: '16px 0 0', borderLeft: '2px solid #e2e8f0' }}>
            {n.timeline.rows.map((r, i) => (
              <li key={i} style={{ position: 'relative', padding: '0 0 18px 20px' }}>
                <span aria-hidden="true" style={{ position: 'absolute', left: -6, top: 6, width: 10, height: 10, borderRadius: 999, background: '#fff', border: `2px solid ${TEAL}` }} />
                <div style={{ fontSize: 13, fontWeight: 700, color: TEAL, fontVariantNumeric: 'tabular-nums' }}>{r.date}</div>
                <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.5, marginTop: 2 }}>
                  <RefLink url={r.url}>{r.title}</RefLink>
                </div>
                <div style={{ fontSize: 15, lineHeight: 1.65, color: '#334155', marginTop: 2 }}>
                  {r.note}
                  {r.also && (
                    <>
                      {' · '}
                      <span style={{ fontSize: 14 }}><RefLink url={r.also.url}>{r.also.label}</RefLink></span>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ② 데이터 한 장 */}
        <section aria-labelledby="nl-2" style={{ marginTop: 28 }}>
          <h2 id="nl-2" style={h2}>② {n.chart.heading}</h2>
          <figure style={{ margin: '16px 0 0', border: '1px solid #e2e8f0', borderRadius: 12, padding: '18px 20px' }}>
            <figcaption style={{ fontSize: 15, fontWeight: 700, color: INK }}>{n.chart.title} <span style={{ fontWeight: 500, color: SUB, fontSize: 13 }}>(단위: {n.chart.unit})</span></figcaption>
            <ul style={{ listStyle: 'none', padding: 0, margin: '14px 0 0', display: 'grid', gap: 12 }}>
              {n.chart.bars.map((b) => (
                <li key={b.label} title={`${b.label} ${b.value}${n.chart.unit}`} style={{ display: 'grid', gridTemplateColumns: 'minmax(96px, 128px) 1fr', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 14, color: '#334155' }}>{b.label}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    <span aria-hidden="true" style={{ flex: '1 1 auto', position: 'relative', height: 14, background: '#f1f5f9', borderRadius: 4 }}>
                      <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.max((b.value / max) * 100, 0.8)}%`, background: TEAL, borderRadius: 4 }} />
                    </span>
                    <span style={{ flex: '0 0 auto', minWidth: 44, textAlign: 'right', fontSize: 14, fontWeight: 700, color: INK, fontVariantNumeric: 'tabular-nums' }}>
                      {b.value}{n.chart.unit}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <p style={{ ...body, fontSize: 15, marginTop: 16 }}>{n.chart.extra}</p>
            <p style={{ fontSize: 13, lineHeight: 1.7, color: SUB, margin: '10px 0 0', background: '#f8fafc', borderRadius: 8, padding: '8px 12px' }}>
              <strong style={{ color: '#334155' }}>읽을 때 주의:</strong> {n.chart.caveat}
            </p>
            <p style={{ fontSize: 12, color: '#64748b', margin: '10px 0 0' }}>출처: {n.chart.source}</p>
          </figure>
        </section>

        {/* ③ 근거 지도 빈칸 */}
        <section aria-labelledby="nl-3" style={{ marginTop: 40 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <h2 id="nl-3" style={h2}>③ {n.gaps.heading}</h2>
            <Badge>분석자 해석</Badge>
          </div>
          <p style={{ ...body, fontSize: 14, color: SUB }}>
            고령화·돌봄 세부문제 {all.length}개 중 직접 근거 {count('direct')} · 간접 근거 {count('indirect')} · 근거 미발견 {count('none')} ({n.gaps.asOf} 기준)
          </p>
          <ul aria-label="근거 표시의 뜻" style={{ listStyle: 'none', padding: 0, margin: '8px 0 0', display: 'grid', gap: 4, fontSize: 13, color: SUB }}>
            {(['direct', 'indirect', 'none'] as EvidenceLevel[]).map((l) => (
              <li key={l} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span aria-hidden="true" style={{ flex: 'none', width: 12, height: 12, borderRadius: 3, background: LEVEL[l].bg, border: `1px solid ${LEVEL[l].border}` }} />
                <span>
                  <strong style={{ color: '#334155' }}>{LEVEL[l].mark} {LEVEL[l].name}</strong> — {LEVEL_DESC[l]}
                </span>
              </li>
            ))}
          </ul>
          <Tiles title="원인" tiles={n.gaps.causes} />
          <Tiles title="영향" tiles={n.gaps.effects} />
          <dl style={{ margin: '18px 0 0', display: 'grid', gap: 10 }}>
            <div>
              <dt style={{ fontSize: 14, fontWeight: 700, color: TEAL }}>근거가 몰린 곳</dt>
              <dd style={{ margin: '2px 0 0', fontSize: 15, lineHeight: 1.65, color: '#334155' }}>{n.gaps.hot}</dd>
            </div>
            <div>
              <dt style={{ fontSize: 14, fontWeight: 700, color: '#b45309' }}>아직 근거가 없는 곳 {count('none')}개</dt>
              <dd style={{ margin: '2px 0 0', fontSize: 15, lineHeight: 1.65, color: '#334155' }}>{n.gaps.empty}</dd>
            </div>
          </dl>
          <p style={{ fontSize: 13, lineHeight: 1.7, color: SUB, margin: '12px 0 0', background: '#f8fafc', borderRadius: 8, padding: '8px 12px' }}>
            <strong style={{ color: '#334155' }}>읽을 때 주의:</strong> {n.gaps.caveat}
          </p>
          {domain && (
            <Link to={`/domain/${domain.id}`} style={{ display: 'inline-flex', marginTop: 14, fontSize: 14, fontWeight: 600, color: '#b45309', border: '1px solid #fcd34d', background: '#fffbeb', borderRadius: 8, padding: '8px 14px', textDecoration: 'none' }}>
              사회문제 탐색에서 직접 보기 →
            </Link>
          )}
        </section>

        <p style={{ ...body, marginTop: 40 }}>
          {n.closing} {n.closingEmoji && <span aria-hidden="true">{n.closingEmoji}</span>}
        </p>

        <footer style={{ marginTop: 32, paddingTop: 20, borderTop: '1px solid #e2e8f0', fontSize: 13, lineHeight: 1.7, color: SUB }}>
          <div style={{ fontWeight: 700, color: '#334155' }}>발행: {n.publisher}</div>
          <ul style={{ margin: '8px 0 0', paddingLeft: 18 }}>
            {n.sources.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </footer>
      </article>

      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginTop: 20, fontSize: 14, fontWeight: 600 }}>
        <Link to="/newsletter" style={{ color: SUB, textDecoration: 'none' }}>← 뉴스레터 목록</Link>
        {domain && (
          <Link to={`/domain/${domain.id}`} style={{ color: '#b45309', textDecoration: 'none' }}>{domain.name} 탐색기 보기 →</Link>
        )}
      </div>
    </div>
  );
}

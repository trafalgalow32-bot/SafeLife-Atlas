// NewsletterDetailPage.tsx — 뉴스레터 본문: 제목·미리보기 → 목차 → 기사(소제목·원문 링크) → 마무리 → 발행·출처.
// 구조는 실무 시절 뉴스레터 형식을 참고했고, 문장은 새로 썼다(공공누리 제1유형 원문 기반).

import { Link, useParams } from 'react-router-dom';
import { getNewsletter } from '../data/newsletters';
import { getDomain } from '../data/domains';

const Emoji = ({ e }: { e?: string }) => (e ? <span aria-hidden="true">{e} </span> : null);

export default function NewsletterDetailPage() {
  const { id } = useParams<{ id: string }>();
  const n = id ? getNewsletter(id) : undefined;

  if (!n) {
    return (
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '48px 24px' }}>
        <p style={{ color: '#475569' }}>요청하신 뉴스레터를 찾을 수 없습니다.</p>
        <Link to="/newsletter" style={{ color: '#b45309', fontWeight: 600, textDecoration: 'none' }}>← 뉴스레터 목록</Link>
      </div>
    );
  }

  const domain = getDomain(n.domainId);
  const body = { fontSize: 16, lineHeight: 1.8, color: '#334155', margin: '10px 0 0' } as const;

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '20px 24px 56px' }}>
      <div style={{ fontSize: 13, color: '#64748b', marginBottom: 16 }}>
        <Link to="/" style={{ color: '#64748b', textDecoration: 'none' }}>홈</Link> /{' '}
        <Link to="/newsletter" style={{ color: '#64748b', textDecoration: 'none' }}>뉴스레터</Link> /{' '}
        <span style={{ color: '#475569' }}>{n.issueLabel}</span>
      </div>

      <article style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: '32px 28px' }}>
        <header>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', fontSize: 13 }}>
            <span style={{ fontWeight: 600, color: '#b45309' }}>{n.issueLabel}</span>
            <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 6, background: '#f1f5f9', color: '#475569' }}>{n.areaLabel}</span>
          </div>
          <h1 style={{ fontSize: 28, lineHeight: 1.35, fontWeight: 700, margin: '12px 0 0', letterSpacing: '-0.02em', color: '#0f172a' }}>
            {n.title} {n.titleEmoji && <span aria-hidden="true">{n.titleEmoji}</span>}
          </h1>
          <p style={{ ...body, color: '#475569', marginTop: 14 }}>{n.preview}</p>
        </header>

        <nav aria-label="목차" style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: '16px 20px', marginTop: 24 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#475569' }}>목차</div>
          <ol style={{ margin: '8px 0 0', paddingLeft: 22, display: 'grid', gap: 6 }}>
            {n.articles.map((a, i) => (
              <li key={i} style={{ fontSize: 15, lineHeight: 1.5 }}>
                <a href={`#article-${i + 1}`} style={{ color: '#0f172a', textDecoration: 'none' }}>
                  {a.title} <Emoji e={a.emoji} />
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {n.articles.map((a, i) => (
          <section key={i} id={`article-${i + 1}`} style={{ marginTop: 40, scrollMarginTop: 16 }}>
            <h2 style={{ fontSize: 22, lineHeight: 1.4, fontWeight: 700, margin: 0, color: '#0f172a' }}>
              {i + 1}. {a.title} <Emoji e={a.emoji} />
            </h2>
            <p style={{ ...body, fontStyle: 'italic', color: '#475569' }}>{a.subtitle}</p>
            <p style={body}>{a.intro}</p>
            {a.sections.map((s, j) => (
              <div key={j} style={{ marginTop: 24 }}>
                <h3 style={{ fontSize: 17, fontWeight: 700, margin: 0, color: '#0f172a' }}>
                  <Emoji e={s.emoji} />
                  {s.heading}
                </h3>
                <p style={body}>{s.body}</p>
              </div>
            ))}
            <a
              href={a.sourceUrl}
              target="_blank"
              rel="noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 18, fontSize: 14, fontWeight: 600, color: '#b45309', border: '1px solid #fcd34d', background: '#fffbeb', borderRadius: 8, padding: '8px 14px', textDecoration: 'none' }}
            >
              원문 보도자료 보기 ({a.sourceLabel}) ↗<span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}> (새 창)</span>
            </a>
          </section>
        ))}

        <p style={{ ...body, marginTop: 40 }}>
          {n.closing} {n.closingEmoji && <span aria-hidden="true">{n.closingEmoji}</span>}
        </p>

        <footer style={{ marginTop: 32, paddingTop: 20, borderTop: '1px solid #e2e8f0', fontSize: 13, lineHeight: 1.7, color: '#475569' }}>
          <div style={{ fontWeight: 700, color: '#334155' }}>발행: {n.publisher}</div>
          <ul style={{ margin: '8px 0 0', paddingLeft: 18 }}>
            {n.sources.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </footer>
      </article>

      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginTop: 20, fontSize: 14, fontWeight: 600 }}>
        <Link to="/newsletter" style={{ color: '#475569', textDecoration: 'none' }}>← 뉴스레터 목록</Link>
        {domain && (
          <Link to={`/domain/${domain.id}`} style={{ color: '#b45309', textDecoration: 'none' }}>{domain.name} 탐색기 보기 →</Link>
        )}
      </div>
    </div>
  );
}

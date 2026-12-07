// DomainDetailPage.tsx — 도메인 상세: 사회문제 정의 블록 + 탐색기.

import { useParams, useSearchParams, Link } from 'react-router-dom';
import { getDomain, DOMAINS } from '../data/domains';
import { Explorer } from '../components/Explorer';

export default function DomainDetailPage() {
  const { domainId } = useParams<{ domainId: string }>();
  const [searchParams] = useSearchParams();
  const domain = domainId ? getDomain(domainId) : undefined;

  if (!domain) {
    return (
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '48px 24px' }}>
        <p style={{ color: '#475569' }}>요청하신 사회문제를 찾을 수 없습니다.</p>
        <Link to="/" style={{ color: '#b45309', fontWeight: 600, textDecoration: 'none' }}>← 홈으로</Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '20px 24px 48px' }}>
      <div style={{ fontSize: 13, color: '#64748b', marginBottom: 16 }}>
        <Link to="/" style={{ color: '#64748b', textDecoration: 'none' }}>홈</Link> / 사회문제 탐색 / <span style={{ color: '#475569' }}>{domain.name}</span>
      </div>

      {/* 영역 전환: 상단 메뉴는 대표 영역으로 바로 오므로, 공개 영역끼리 여기서 오간다 */}
      <nav aria-label="탐색 영역 선택" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
        {DOMAINS.filter((d) => d.status === 'live').map((d) => {
          const active = d.id === domain.id;
          return (
            <Link
              key={d.id}
              to={`/domain/${d.id}`}
              aria-current={active ? 'page' : undefined}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 999, fontSize: 14,
                fontWeight: active ? 700 : 500, textDecoration: 'none',
                border: '1px solid ' + (active ? '#0f172a' : '#cbd5e1'),
                background: active ? '#0f172a' : '#fff', color: active ? '#fff' : '#334155',
              }}
            >
              {d.name}
              {d.badge && (
                <span style={{ fontSize: 11, fontWeight: 600, padding: '1px 7px', borderRadius: 999, background: active ? '#f59e0b' : '#f1f5f9', color: active ? '#0f172a' : '#475569' }}>
                  {d.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {domain.estimateWarning && (
        <div
          role="note"
          style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, padding: '14px 18px', marginBottom: 16, color: '#b91c1c', fontSize: 15, lineHeight: 1.6 }}
        >
          <strong>※ 분석자 추정값</strong> — {domain.estimateWarning}
        </div>
      )}

      <section style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 32 }}>
        <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', color: '#64748b' }}>사회문제 정의</div>
        <h1 style={{ fontSize: 28, fontWeight: 700, margin: '14px 0 0' }}>{domain.name}</h1>
        <p style={{ fontSize: 16, lineHeight: 1.7, color: '#334155', margin: '12px 0 0', maxWidth: 780 }}>{domain.definition}</p>

        {domain.officialDef && (
          <figure style={{ margin: '20px 0 0', maxWidth: 780, background: '#f8fafc', borderLeft: '3px solid #cbd5e1', borderRadius: 8, padding: '12px 16px' }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>공식 영역 정의 · {domain.officialDef.area}</div>
            <blockquote style={{ margin: '6px 0 0', fontSize: 14.5, lineHeight: 1.65, color: '#334155' }}>{domain.officialDef.text}</blockquote>
            <figcaption style={{ fontSize: 12, color: '#64748b', marginTop: 6 }}>
              출처: 관계부처 합동, 「제3차 과학기술 기반 사회문제해결 종합계획(2023~2027)」 별첨4 43개 사회문제 영역 개요
            </figcaption>
          </figure>
        )}

        {domain.metrics && domain.metrics.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginTop: 24 }}>
            {domain.metrics.map((m) => (
              <div key={m.label} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 14 }}>
                <div style={{ fontSize: 12, color: '#64748b' }}>{m.label}</div>
                <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>{m.value}</div>
              </div>
            ))}
          </div>
        )}

        {domain.sourceNote && <div style={{ fontSize: 12, color: '#64748b', marginTop: 16 }}>{domain.sourceNote}</div>}
      </section>

      {domain.status === 'live' ? (
        <div style={{ marginTop: 24 }}>
          <Explorer
            domainId={domain.id}
            initialNodeId={searchParams.get('node') ?? undefined}
            fromArchiveId={searchParams.get('from') ?? undefined}
            fromRelation={searchParams.get('rel') === 'impact' ? 'impact' : 'evidence'}
          />
          <div style={{ fontSize: 12, color: '#64748b', marginTop: 12, lineHeight: 1.6 }}>
            인과 엣지(화살표)는 보고서의 원인·영향 분류 체계에 근거한 분석자 추론 레이어입니다.
          </div>
          {domain.judgmentNote && (
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 6, lineHeight: 1.6 }}>{domain.judgmentNote}</div>
          )}
        </div>
      ) : (
        <div style={{ marginTop: 24, background: '#fff', border: '1px dashed #cbd5e1', borderRadius: 12, padding: '48px 24px', textAlign: 'center' }}>
          <div style={{ fontSize: 16, fontWeight: 600, color: '#475569' }}>이 사회문제의 구조 탐색기는 준비 중입니다.</div>
          <div style={{ fontSize: 14, color: '#64748b', marginTop: 6 }}>현재는 대표 영역인 고령화·돌봄과 파일럿 보이스피싱이 공개되어 있습니다.</div>
          <Link to="/domain/elderly-care" style={{ display: 'inline-block', marginTop: 16, color: '#b45309', fontWeight: 600, textDecoration: 'none' }}>고령화·돌봄 탐색기 보기 →</Link>
        </div>
      )}
    </div>
  );
}

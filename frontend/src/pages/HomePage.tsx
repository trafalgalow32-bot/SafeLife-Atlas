// HomePage.tsx — 홈: 히어로 + 도메인 카드 그리드 + 자료실 미리보기 + 접근성 안내.

import { Link } from 'react-router-dom';
import { DOMAINS, type DomainMeta } from '../data/domains';
import { useArchive, normalizeUrl } from '../api/useArchive';
import { ARCHIVE_EXTRAS } from '../data/archiveExtras';
import { LATEST_NEWSLETTER } from '../data/newsletters';

// 지금 볼 수 있는 주제만 큰 카드로, 누르는 곳은 버튼 모양으로(12-30)
function DomainCard({ domain }: { domain: DomainMeta }) {
  return (
    <Link
      to={`/domain/${domain.id}`}
      className="home-card"
      style={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: 12, padding: 24, display: 'flex', flexDirection: 'column', gap: 12, textDecoration: 'none', color: 'inherit' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 22, fontWeight: 700 }}>{domain.name}</span>
        {domain.badge && <span style={{ fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 999, background: '#fef3c7', color: '#92400e' }}>{domain.badge}</span>}
      </div>
      <p style={{ fontSize: 15, lineHeight: 1.6, color: '#475569', margin: 0, flex: 1 }}>{domain.shortDef}</p>
      <span style={{ alignSelf: 'flex-start', fontSize: 14, fontWeight: 600, color: '#fff', background: '#0f172a', borderRadius: 8, padding: '10px 16px', marginTop: 4 }}>
        원인과 영향 보기 →
      </span>
    </Link>
  );
}

export default function HomePage() {
  const { items: archiveItems, loading } = useArchive();
  // '최근 업데이트' = 자료실 목록과 같은 기준(발행일 최신순)으로 상위 3건
  const latestArchive = [...archiveItems].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  return (
    <>
      <section style={{ background: '#fff', borderBottom: '1px solid #e2e8f0' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '56px 24px' }}>
          <div style={{ maxWidth: 760 }}>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', color: '#b45309' }}>과학기술로 해결하는 사회문제 · 사회문제해결 R&amp;D</div>
            <h1 style={{ fontSize: 40, lineHeight: 1.2, fontWeight: 700, margin: '12px 0 0', letterSpacing: '-0.02em' }}>과학기술은 사회문제 해결에 어떻게 개입하는가</h1>
            <p style={{ fontSize: 17, lineHeight: 1.6, color: '#475569', margin: '16px 0 0' }}>
              사회문제와 정책에 관심 있는 분들을 위해, 과학기술 개입의 근거를 부처 보도자료에서 찾아 정리했습니다. 원인과 영향의 구조 위에서 어디에 근거가 모여 있고 어디가 아직 비어 있는지 확인해 보세요.
            </p>
          </div>
        </div>
      </section>

      {(loading || latestArchive.length > 0) && (
        <section aria-labelledby="news-h" style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px 8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 16, marginBottom: 16 }}>
            <h2 id="news-h" style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>최근 정부 자료</h2>
            <Link to="/archive" style={{ fontSize: 14, fontWeight: 600, color: '#b45309', textDecoration: 'none', whiteSpace: 'nowrap' }}>자료 전체 보기 →</Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
            {/* 받는 동안 같은 크기의 빈 틀로 자리를 잡아 두어, 도착했을 때 아래 내용이 밀려나지 않게 한다(12-30) */}
            {latestArchive.length === 0 && [0, 1, 2].map((n) => <div key={n} aria-hidden="true" style={{ height: 320, boxSizing: 'border-box', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 12 }} />)}
            {latestArchive.map((item) => {
              const image = item.url ? ARCHIVE_EXTRAS[normalizeUrl(item.url)]?.image : undefined;
              return (
                <Link
                  key={item.id ?? item.title}
                  to={item.id != null ? `/archive/${item.id}` : '/archive'}
                  className="home-card"
                  style={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: 12, overflow: 'hidden', display: 'flex', flexDirection: 'column', textDecoration: 'none', color: 'inherit' }}
                >
                  {image && <img src={image.src} alt="" width={image.width} height={image.height} style={{ display: 'block', width: '100%', height: 170, objectFit: 'contain', background: '#fff', borderBottom: '1px solid #f1f5f9' }} />}
                  <div style={{ padding: '16px 20px 20px', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {[item.field, item.area].filter(Boolean).map((t) => <span key={t} style={{ fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 999, background: '#f1f5f9', color: '#475569' }}>{t}</span>)}
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.5, flex: 1 }}>{item.title}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, fontSize: 13, color: '#64748b' }}>
                      <span>{item.org} · {item.date}</span>
                      <span style={{ fontWeight: 600, color: '#b45309', whiteSpace: 'nowrap' }}>요약 보기 →</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
          <p style={{ fontSize: 12, color: '#64748b', margin: '10px 0 0' }}>그림은 AI로 생성한 개념 일러스트입니다.</p>
        </section>
      )}

      <section aria-labelledby="explore-h" style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px 8px' }}>
        <h2 id="explore-h" style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>궁금한 사회문제를 눌러 보세요</h2>
        <p style={{ color: '#475569', fontSize: 15, margin: '6px 0 20px' }}>왜 생기고 어떤 영향으로 이어지는지 볼 수 있습니다. 고령화·돌봄은 과학기술 개입의 근거까지 정리했습니다.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
          {DOMAINS.filter((d) => d.status === 'live').map((d) => <DomainCard key={d.id} domain={d} />)}
        </div>
        <p style={{ fontSize: 13, color: '#64748b', margin: '14px 0 0' }}>
          준비하거나 검토 중인 주제: {DOMAINS.filter((d) => d.status !== 'live').map((d) => d.name).join(' · ')}
        </p>
      </section>

      {LATEST_NEWSLETTER && (
        <section aria-label="뉴스레터 최신호" style={{ maxWidth: 1200, margin: '0 auto', padding: '36px 24px 0' }}>
          <Link
            to={`/newsletter/${LATEST_NEWSLETTER.id}`}
            style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px 14px', background: '#0f172a', color: '#fff', borderRadius: 12, padding: '16px 22px', textDecoration: 'none' }}
          >
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', color: '#fcd34d' }}>뉴스레터 최신호 · {LATEST_NEWSLETTER.issueLabel}</span>
            <span style={{ fontSize: 15, fontWeight: 600, flex: '1 1 260px' }}>{LATEST_NEWSLETTER.title}</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#fcd34d', whiteSpace: 'nowrap' }}>읽기 →</span>
          </Link>
        </section>
      )}

      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '20px 24px 48px' }}>
        <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 12, padding: '20px 24px', display: 'flex', gap: 16, alignItems: 'center' }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#b45309" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}>
            <circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" />
          </svg>
          <div>
            <div style={{ fontWeight: 600, fontSize: 15 }}>그래프를 읽기 어렵나요?</div>
            <div style={{ fontSize: 14, color: '#78350f', marginTop: 2 }}>모든 인과 구조를 목록과 표로 제공하는 대체 뷰가 있습니다. 키보드만으로도 전부 탐색할 수 있어요.</div>
          </div>
        </div>
      </section>
    </>
  );
}

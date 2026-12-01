// NewsletterListPage.tsx — 뉴스레터 목록 (원본 플랫폼의 '지난 호 보기'에 해당). 데이터: data/newsletters.ts

import { Link } from 'react-router-dom';
import { NEWSLETTERS } from '../data/newsletters';

export default function NewsletterListPage() {
  return (
    <section style={{ maxWidth: 1200, margin: '0 auto', padding: '44px 24px 56px' }}>
      <div style={{ maxWidth: 760 }}>
        <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', color: '#b45309' }}>뉴스레터</div>
        <h1 style={{ fontSize: 32, fontWeight: 700, margin: '12px 0 0', letterSpacing: '-0.02em', color: '#0f172a' }}>
          공공자료를 읽기 쉬운 글로
        </h1>
        <p style={{ fontSize: 16, lineHeight: 1.7, color: '#475569', margin: '14px 0 0' }}>
          자료실에 모은 부처 보도자료를 주제별로 엮어, 한 가지 질문에 흐름 · 데이터 · 근거 지도로 답합니다. 자료 하나하나의 요약은 자료실에서, 여러 자료를 엮은 해석은 뉴스레터에서 볼 수 있어요. 모든 글은 원문과 대조해 검수한 뒤 발행합니다.
        </p>
      </div>

      <ul style={{ listStyle: 'none', margin: '28px 0 0', padding: 0, display: 'grid', gap: 16 }}>
        {NEWSLETTERS.map((n) => (
          <li key={n.id}>
            <Link
              to={`/newsletter/${n.id}`}
              style={{ display: 'flex', flexDirection: 'column', gap: 10, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: '22px 24px', textDecoration: 'none', color: 'inherit' }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', fontSize: 13, color: '#64748b' }}>
                <span style={{ fontWeight: 600, color: '#334155' }}>{n.issueLabel}</span>
                <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 6, background: '#f1f5f9', color: '#475569' }}>{n.areaLabel}</span>
                <span>자료 {n.timeline.rows.reduce((k, r) => k + (r.also ? 2 : 1), 0)}건 엮음</span>
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#0f172a', lineHeight: 1.4 }}>
                {n.title} {n.titleEmoji && <span aria-hidden="true">{n.titleEmoji}</span>}
              </div>
              <p style={{ fontSize: 15, lineHeight: 1.6, color: '#475569', margin: 0 }}>{n.preview}</p>
              <span style={{ fontSize: 14, fontWeight: 600, color: '#b45309' }}>읽기 →</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// AboutPage.tsx — 소개 가이드북: 제작 의도 · 무엇을 하나 · 기술 스택 · 데이터 라이선스.
// 2026-12-02: '왜 이렇게 만들었나'·기술 선택 이유는 발표 PPT·포폴 안내 자료로 이관
// (원문 보존: decision log/소개페이지_이관_설계결정·기술선택이유_261202.md). 웹에서는 간결하게.
// 용도 2개를 하나로: 베타 테스터용 안내 + 면접용 소개. (2026-11-27 피벗 반영: 대표 영역 돌봄 · 파일럿 보이스피싱 · 근거 칩 판정)

import { Atom, FileCode, Workflow, Zap, Server, Database, Cloud } from 'lucide-react';

// 아이콘은 일반 도형(lucide)만 쓴다 — 각 기술의 공식 로고는 쓰지 않는다.
const stack = [
  { name: 'React', Icon: Atom },
  { name: 'TypeScript', Icon: FileCode },
  { name: 'React Flow', Icon: Workflow },
  { name: 'Vite', Icon: Zap },
  { name: 'FastAPI', Icon: Server },
  { name: 'PostgreSQL', Icon: Database },
  { name: 'Render', Icon: Cloud },
];

const roadmap: string[] = [
  '정책-여론 갭: 해결 측(부처 보도자료)과 문제·여론 측(빅카인즈 언론 보도)을 세부문제 단위로 대조',
  '자료실 → 근거 연결: 관리자 검토·발행을 거친 자료가 해당 세부문제의 근거 칩으로 자동 연결',
  '격주 모니터링으로 근거 확대 — 치매·재정처럼 아직 근거 미발견인 세부문제부터',
];

export default function AboutPage() {
  const eyebrow = { fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', color: '#b45309' } as const;
  const h2 = { fontSize: 20, fontWeight: 700, margin: '0 0 6px', color: '#0f172a', letterSpacing: '-0.01em' } as const;
  const lead = { fontSize: 15, lineHeight: 1.7, color: '#475569', margin: '0 0 20px', maxWidth: 720 } as const;
  const p = { fontSize: 15, lineHeight: 1.7, color: '#334155', margin: 0 } as const;
  const card = { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: '20px 22px' } as const;
  const grid = (min: number) =>
    ({ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(${min}px, 1fr))`, gap: 16, marginTop: 16 } as const);

  return (
    <section style={{ maxWidth: 1200, margin: '0 auto', padding: '44px 24px 56px' }}>
      {/* 히어로 */}
      <div style={{ maxWidth: 780 }}>
        <div style={eyebrow}>소개 · 가이드북</div>
        <h1 style={{ fontSize: 32, fontWeight: 700, margin: '12px 0 0', letterSpacing: '-0.02em', color: '#0f172a' }}>
          과학기술로 해결하는 사회문제, 국민의 눈높이에서
        </h1>
        <p style={{ ...lead, fontSize: 17, color: '#334155', marginTop: 16 }}>
          과학기술로 사회문제를 해결하는 사회문제해결 R&amp;D의 국민 체감도를 높이기 위해 본 플랫폼(SafeLife-Atlas)을 개설하였습니다. 보고서는 두껍고 자료는 방대하여, 좋은 연구 취지에 비해 시인성·접근성 면에서 아쉬운 측면이 있었습니다. 본 플랫폼은 하나의 사회문제 영역을 원인과 영향의 구조로 나누어 보고, 과학기술과 사회문제 해결이 어떤 식으로 연관될 수 있는지 공공자료를 근거로 살펴보는 소형 플랫폼입니다.
        </p>
      </div>

      {/* 한눈에 보기 */}
      <div style={grid(220)} aria-label="한눈에 보기">
        {[
          { k: '대표 영역', v: '고령화·돌봄 — 돌봄 수요는 급증하는데 사람·시설이 따라가지 못하는 "돌봄 공백"' },
          { k: '파일럿', v: '보이스피싱 — 플랫폼 구조(정의 → 구조 → 자료 → 배포)를 끝까지 검증한 첫 도메인' },
          { k: '판정 방식', v: '분석자 점수가 아니라 부처 보도자료 근거 칩으로 과학기술 개입을 판정' },
          { k: '누구를 위해', v: '사회문제와 정책에 관심이 있어, 과학기술이 어떻게 개입하는지 근거와 함께 읽고 싶은 분 (시민·학생·기자·공공기관 종사자 등)' },
        ].map((item) => (
          <div key={item.k} style={card}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#b45309', marginBottom: 6 }}>{item.k}</div>
            <div style={{ fontSize: 14, lineHeight: 1.6, color: '#334155' }}>{item.v}</div>
          </div>
        ))}
      </div>

      {/* 무엇을 하나 */}
      <div style={{ marginTop: 48 }}>
        <h2 style={h2}>무엇을 하나</h2>
        <p style={lead}>네 단계로 깊이를 더합니다. 들어오자마자 그래프를 던지지 않고, 문제가 무엇인지부터 정의합니다.</p>
        <div style={grid(220)}>
          {[
            { n: '01', t: '정의', d: '사회문제가 무엇인지 먼저 읽는다. 열람 전 반드시 거치는 단계.' },
            { n: '02', t: '구조', d: '세부문제(원인·영향)와 인과관계를 그래프와 목록으로 본다.' },
            { n: '03', t: '근거로 판정', d: '세부문제마다 부처 보도자료 근거를 붙여 과학기술 개입을 판정하고, 근거가 없는 곳을 해결 갭 후보로 드러낸다.' },
            { n: '04', t: '자료', d: '근거와 관련 공공자료를 공공누리 원문으로 바로 연결한다.' },
          ].map((s) => (
            <div key={s.n} style={card}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#64748b' }}>{s.n}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', margin: '4px 0 6px' }}>{s.t}</div>
              <div style={{ fontSize: 14, lineHeight: 1.6, color: '#475569' }}>{s.d}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 기술 스택 */}
      <div style={{ marginTop: 48 }}>
        <h2 style={h2}>기술 스택</h2>
        <ul aria-label="사용 기술" style={{ listStyle: 'none', padding: 0, margin: '16px 0 0', display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {stack.map(({ name, Icon }) => (
            <li key={name} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 999, padding: '8px 14px', fontSize: 14, fontWeight: 600, color: '#0f172a' }}>
              <Icon size={16} color="#b45309" aria-hidden="true" />
              {name}
            </li>
          ))}
        </ul>
      </div>

      {/* 데이터와 라이선스 */}
      <div style={{ marginTop: 48, maxWidth: 860 }}>
        <h2 style={h2}>데이터와 라이선스</h2>
        <p style={{ ...p, marginTop: 8 }}>
          분류 체계는 「제3차 과학기술 기반 사회문제해결 종합계획」의 10대 분야 43개 영역을 따릅니다. 근거 칩은 과학기술정보통신부·보건복지부 등 부처 보도자료 가운데 공공누리 제1유형으로 개방된 것만 쓰고, 원문은 재호스팅하지 않고 원본 URL로 연결합니다. KISTEP 발간물은 자유이용 표시(공공누리)가 없어, 문제트리 같은 방법론만 참고하고 출처를 밝히며 본문·도표는 옮기지 않습니다. NTIS 과제 데이터는 이용 조건을 확인하기 전까지 근거로 쓰지 않습니다. 빅카인즈 언론 키워드는 집계 결과만 활용하고 기사를 전재하지 않습니다.
        </p>
      </div>

      {/* 정직성 노트 */}
      <div
        style={{
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: 14,
          padding: '20px 24px',
          marginTop: 32,
          maxWidth: 860,
        }}
      >
        <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a', marginBottom: 8 }}>정직하게 밝혀두는 것</div>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, lineHeight: 1.7, color: '#475569' }}>
          <li>인과 엣지는 원본에 그려진 것이 아니라 분류 체계에 근거한 분석자 추론 레이어입니다.</li>
          <li>근거 미발견은 과학기술 개입이 없다는 뜻이 아니라, 지금까지 모니터링한 자료(2025~26 부처 보도자료 7건)에서 찾지 못했다는 뜻입니다. 자료가 쌓이면 판정이 바뀝니다.</li>
          <li>보도자료가 어느 세부문제의 근거인지 연결하는 일은 분석자의 매핑 판단이며, 직접 효과와 간접 효과를 구분해 표시합니다.</li>
          <li>파일럿 보이스피싱의 세부문제 트리는 KISTEP 문제트리 양식을 바탕으로 재구성한 것으로 원출처 보고서는 확보하지 못했고, 시급성·과기 기대 점수도 분석자 판단입니다.</li>
          <li>성능 지표는 측정 환경에 따라 달라질 수 있어, 전달 경로와 무관한 접근성 중심으로만 인용합니다.</li>
        </ul>
      </div>

      {/* 앞으로 */}
      <div style={{ marginTop: 48, maxWidth: 860 }}>
        <h2 style={h2}>앞으로</h2>
        <ul style={{ margin: '12px 0 0', paddingLeft: 18, fontSize: 14.5, lineHeight: 1.8, color: '#334155' }}>
          {roadmap.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </div>

      {/* 만든 배경 credit */}
      <div style={{ marginTop: 48, paddingTop: 24, borderTop: '1px solid #e2e8f0', maxWidth: 860 }}>
        <p style={{ fontSize: 13.5, lineHeight: 1.7, color: '#64748b', margin: 0 }}>
          본 플랫폼은 사회문제해결 R&amp;D 현장, 특히 (KISTEP) 사회문제해결플랫폼의 자료 모니터링·분류 실무 경험에서 출발했습니다. 자료의 출처와 분류 체계는 그 경험에 기반합니다. 조직을 홍보하려는 것이 아니라, 자료의 근거를 밝히기 위한 credit입니다.
        </p>
      </div>
    </section>
  );
}

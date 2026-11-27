// AdminPage.tsx — 관리자 전용 자료실 관리 화면 (slice 3)
//
// 공개 셸 밖의 독립 라우트(/admin). 토큰 없으면 로그인, 있으면 관리 대시보드.
// 워크플로: 작성 중(draft) → 검토 중(review) → 발행됨(published). 공개 자료실은 '발행됨'만 노출.
// 톤: 본 플랫폼과 동일한 슬레이트+앰버 인라인 스타일(Tailwind 미사용 규율 연속).

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  login,
  getToken,
  setToken,
  clearToken,
  listRecords,
  createRecord,
  updateRecord,
  deleteRecord,
  bulkUpload,
  batchAction,
  AdminApiError,
  type BatchAction,
  type AdminRecord,
  type RecordInput,
} from '../api/adminClient';
import { KINDS, FIELDS, LICENSES, areasFor } from '../data/taxonomy';

// 상태 배지 메타(3단).
const STATUS_META: Record<string, { label: string; bg: string; fg: string }> = {
  draft: { label: '작성 중', bg: '#f1f5f9', fg: '#475569' },
  review: { label: '검토 중', bg: '#fef3c7', fg: '#b45309' },
  published: { label: '발행됨', bg: '#dcfce7', fg: '#15803d' },
};

// 상태별 허용 전환(검토→발행 워크플로 + 되돌림 경로).
const TRANSITIONS: Record<string, { to: string; label: string }[]> = {
  draft: [{ to: 'review', label: '검토 요청' }],
  review: [
    { to: 'published', label: '발행' },
    { to: 'draft', label: '반려' },
  ],
  published: [{ to: 'draft', label: '내리기' }],
};

export default function AdminPage() {
  const [token, setTokenState] = useState<string | null>(getToken());

  if (!token) {
    return (
      <LoginView
        onSuccess={(t) => {
          setToken(t);
          setTokenState(t);
        }}
      />
    );
  }
  return (
    <DashboardView
      onLogout={() => {
        clearToken();
        setTokenState(null);
      }}
    />
  );
}

// ───────────────────────── 로그인 ─────────────────────────

function LoginView({ onSuccess }: { onSuccess: (token: string) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      const t = await login(username, password);
      onSuccess(t);
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : '로그인에 실패했습니다.');
      setBusy(false);
    }
  };

  return (
    <div style={shell.page}>
      <div style={{ maxWidth: 380, margin: '0 auto', padding: '72px 24px' }}>
        <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.06em', color: '#64748b' }}>
          관리자
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 700, margin: '8px 0 4px' }}>자료실 관리 로그인</h1>
        <p style={{ color: '#64748b', fontSize: 13, margin: '0 0 24px' }}>
          SafeLife-Atlas 자료실 검토·발행을 위한 단일 관리자 영역입니다.
        </p>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={fieldLabel}>아이디</span>
            <input
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={input}
              required
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={fieldLabel}>비밀번호</span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={input}
              required
            />
          </label>

          {err && (
            <div role="alert" style={{ fontSize: 13, color: '#b91c1c', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '9px 12px' }}>
              {err}
            </div>
          )}

          <button type="submit" disabled={busy} style={{ ...primaryBtn, marginTop: 4, opacity: busy ? 0.6 : 1 }}>
            {busy ? '확인 중…' : '로그인'}
          </button>
        </form>

        <div style={{ marginTop: 24, fontSize: 13 }}>
          <Link to="/" style={{ color: '#64748b', textDecoration: 'none' }}>
            ← 공개 사이트로
          </Link>
        </div>
      </div>
    </div>
  );
}

// ───────────────────────── 대시보드 ─────────────────────────

function DashboardView({ onLogout }: { onLogout: () => void }) {
  const [records, setRecords] = useState<AdminRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{ kind: 'error' | 'info'; text: string } | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminRecord | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [batchBusy, setBatchBusy] = useState(false);
  const [confirmBatchDelete, setConfirmBatchDelete] = useState(false);

  // 공통 에러 처리: 401=세션만료 로그아웃 / 503=DB 미연결 안내 / 그 외 배너.
  const handleErr = useCallback(
    (e: unknown) => {
      if (e instanceof AdminApiError) {
        if (e.status === 401) {
          onLogout();
          return;
        }
        if (e.status === 503) {
          setBanner({
            kind: 'info',
            text: 'DB가 아직 연결되지 않았습니다. Render에 DATABASE_URL을 주입하면 자료 관리가 활성화됩니다. (현재 공개 자료실은 seed 폴백으로 정상 동작)',
          });
          return;
        }
        setBanner({ kind: 'error', text: e.message });
        return;
      }
      setBanner({ kind: 'error', text: '요청 처리 중 오류가 발생했습니다.' });
    },
    [onLogout],
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listRecords();
      setRecords(data);
      setBanner(null);
    } catch (e) {
      if (e instanceof AdminApiError && e.status === 503) setRecords([]);
      handleErr(e);
    } finally {
      setLoading(false);
    }
  }, [handleErr]);

  useEffect(() => {
    void load();
  }, [load]);

  const changeStatus = async (rec: AdminRecord, to: string) => {
    setBusyId(rec.id);
    try {
      const updated = await updateRecord(rec.id, { status: to });
      setRecords((rs) => rs.map((r) => (r.id === updated.id ? updated : r)));
    } catch (e) {
      handleErr(e);
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (id: number) => {
    setBusyId(id);
    try {
      await deleteRecord(id);
      setRecords((rs) => rs.filter((r) => r.id !== id));
      setSelected((prev) => { const next = new Set(prev); next.delete(id); return next; });
      setConfirmId(null);
    } catch (e) {
      handleErr(e);
    } finally {
      setBusyId(null);
    }
  };

  // ── 일괄 선택 ──
  const allIds = records.map((r) => r.id);
  const allChecked = allIds.length > 0 && allIds.every((id) => selected.has(id));
  const someChecked = selected.size > 0 && !allChecked;
  const toggleOne = (id: number) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const toggleAll = () => setSelected(allChecked ? new Set() : new Set(allIds));
  // 선택 중 상태별 개수 → 각 일괄 버튼이 실제로 몇 건에 적용되는지 표시
  const selRecords = records.filter((r) => selected.has(r.id));
  const countBy = (st: string[]) => selRecords.filter((r) => st.includes(r.status)).length;
  const BATCH_LABEL: Record<BatchAction, string> = { review: '검토 요청', published: '발행', draft: '작성 중으로', delete: '삭제' };

  const runBatch = async (action: BatchAction) => {
    setBatchBusy(true);
    try {
      const res = await batchAction([...selected], action);
      await load();
      setSelected(new Set());
      setConfirmBatchDelete(false);
      const skipped = res.skipped.length > 0 ? ` · ${res.skipped.length}건은 현재 상태에서 할 수 없어 건너뜀` : '';
      setBanner({ kind: 'info', text: `${BATCH_LABEL[action]}: ${res.affected}건 처리${skipped}` });
    } catch (e) {
      handleErr(e);
    } finally {
      setBatchBusy(false);
    }
  };

  // RecordForm에서 호출. 성공 시 폼 닫기, 실패 시 throw(폼이 인라인 표시).
  const handleFormSubmit = async (input: RecordInput) => {
    try {
      if (editing) {
        const updated = await updateRecord(editing.id, input);
        setRecords((rs) => rs.map((r) => (r.id === updated.id ? updated : r)));
      } else {
        const created = await createRecord(input);
        setRecords((rs) => [created, ...rs]);
      }
      setFormOpen(false);
      setEditing(null);
    } catch (e) {
      if (e instanceof AdminApiError && e.status === 401) {
        onLogout();
        return;
      }
      throw e;
    }
  };

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (rec: AdminRecord) => {
    setEditing(rec);
    setFormOpen(true);
  };

  return (
    <div style={shell.page}>
      {/* 상단 바 */}
      <header style={{ background: '#0f172a', color: '#fff' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
            <strong style={{ fontSize: 16 }}>자료실 관리</strong>
            <span style={{ fontSize: 11, color: '#94a3b8' }}>SafeLife-Atlas · 검토 → 발행 워크플로</span>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Link to="/archive" style={{ fontSize: 13, color: '#cbd5e1', textDecoration: 'none' }}>
              공개 자료실 ↗
            </Link>
            <button type="button" onClick={onLogout} style={{ ...ghostBtnDark }}>
              로그아웃
            </button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 24px 56px', width: '100%', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}>
          <p style={{ color: '#475569', fontSize: 13, margin: 0, maxWidth: 620 }}>
            작성 중·검토 중 자료는 비공개이며, <strong style={{ color: '#15803d' }}>발행됨</strong> 자료만 공개 자료실에 노출됩니다.
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" onClick={() => setBulkOpen((v) => !v)} style={{ ...primaryBtn, background: '#fff', color: '#0f172a', border: '1px solid #cbd5e1' }} aria-expanded={bulkOpen}>
              엑셀 일괄 등록
            </button>
            <button type="button" onClick={openCreate} style={primaryBtn}>
              + 새 자료 등록
            </button>
          </div>
        </div>

        {banner && (
          <div
            role="alert"
            style={{
              fontSize: 13,
              borderRadius: 8,
              padding: '11px 14px',
              marginBottom: 16,
              border: '1px solid ' + (banner.kind === 'error' ? '#fecaca' : '#fde68a'),
              background: banner.kind === 'error' ? '#fef2f2' : '#fffbeb',
              color: banner.kind === 'error' ? '#b91c1c' : '#92400e',
            }}
          >
            {banner.text}
          </div>
        )}

        {bulkOpen && (
          <BulkUploadPanel
            onDone={async (created) => {
              setBulkOpen(false);
              await load();
              setBanner({ kind: 'info', text: `${created}건을 ‘작성 중’으로 등록했습니다. 검토 요청 → 발행 순서로 진행해 주세요.` });
            }}
            onAuthError={onLogout}
            onCancel={() => setBulkOpen(false)}
          />
        )}

        {formOpen && (
          <RecordForm
            initial={
              editing
                ? {
                    title: editing.title, field: editing.field, license: editing.license, org: editing.org, date: editing.date,
                    url: editing.url ?? '', kind: editing.kind ?? '', area: editing.area ?? '',
                    sub_keywords: editing.sub_keywords ?? '', hashtags: editing.hashtags ?? '',
                    summary: editing.summary ?? '', node_ids: editing.node_ids ?? '',
                  }
                : null
            }
            editing={!!editing}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setFormOpen(false);
              setEditing(null);
            }}
          />
        )}

        {/* 일괄 작업 바 — 하나 이상 선택했을 때만 */}
        {selected.size > 0 && (
          <div role="region" aria-label="선택한 자료 일괄 작업" style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', background: '#0f172a', color: '#fff', borderRadius: 10, padding: '10px 14px', marginBottom: 10, opacity: batchBusy ? 0.6 : 1 }}>
            <strong style={{ fontSize: 13, marginRight: 6 }}>{selected.size}건 선택</strong>
            {confirmBatchDelete ? (
              <>
                <span style={{ fontSize: 13, color: '#fecaca' }}>선택한 {selected.size}건을 삭제할까요? 되돌릴 수 없습니다.</span>
                <button type="button" disabled={batchBusy} onClick={() => runBatch('delete')} style={dangerBtn}>삭제</button>
                <button type="button" onClick={() => setConfirmBatchDelete(false)} style={ghostBtnDark}>취소</button>
              </>
            ) : (
              <>
                <button type="button" disabled={batchBusy || countBy(['draft']) === 0} onClick={() => runBatch('review')} style={ghostBtnDark}>검토 요청 ({countBy(['draft'])})</button>
                <button type="button" disabled={batchBusy || countBy(['review']) === 0} onClick={() => runBatch('published')} style={{ ...ghostBtnDark, borderColor: '#22c55e', color: '#bbf7d0' }}>발행 ({countBy(['review'])})</button>
                <button type="button" disabled={batchBusy || countBy(['review', 'published']) === 0} onClick={() => runBatch('draft')} style={ghostBtnDark}>작성 중으로 ({countBy(['review', 'published'])})</button>
                <button type="button" disabled={batchBusy} onClick={() => setConfirmBatchDelete(true)} style={{ ...ghostBtnDark, borderColor: '#f87171', color: '#fecaca' }}>삭제</button>
                <button type="button" onClick={() => setSelected(new Set())} style={{ ...ghostBtnDark, marginLeft: 'auto' }}>선택 해제</button>
              </>
            )}
          </div>
        )}

        {/* 목록 */}
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, overflow: 'hidden' }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '12px 20px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', fontSize: 12, fontWeight: 600, color: '#64748b' }}>
            <div style={{ width: 18 }}>
              <input
                type="checkbox"
                aria-label="전체 선택"
                checked={allChecked}
                ref={(el) => { if (el) el.indeterminate = someChecked; }}
                onChange={toggleAll}
                disabled={records.length === 0}
              />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>자료 제목</div>
            <div style={{ width: 170 }}>분야 › 영역 · 라이선스</div>
            <div style={{ width: 92 }}>기관</div>
            <div style={{ width: 64 }}>발행</div>
            <div style={{ width: 72 }}>상태</div>
            <div style={{ width: 240, textAlign: 'right' }}>작업</div>
          </div>

          {loading ? (
            <div style={emptyBox}>목록을 불러오는 중…</div>
          ) : records.length === 0 ? (
            <div style={emptyBox}>등록된 자료가 없습니다. “새 자료 등록”으로 첫 자료를 추가해 보세요.</div>
          ) : (
            records.map((rec, i) => {
              const meta = STATUS_META[rec.status] ?? { label: rec.status, bg: '#f1f5f9', fg: '#475569' };
              const busy = busyId === rec.id;
              return (
                <div key={rec.id} style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '14px 20px', borderBottom: i < records.length - 1 ? '1px solid #f1f5f9' : 'none', opacity: busy ? 0.55 : 1, background: selected.has(rec.id) ? '#fffbeb' : undefined }}>
                  <div style={{ width: 18 }}>
                    <input type="checkbox" aria-label={`${rec.title} 선택`} checked={selected.has(rec.id)} onChange={() => toggleOne(rec.id)} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0, fontWeight: 500, fontSize: 14 }}>
                    {rec.kind && <span style={{ fontSize: 11, fontWeight: 700, color: '#b45309', marginRight: 6 }}>[{rec.kind}]</span>}
                    {rec.title}
                    {!rec.area && <span style={{ display: 'block', fontSize: 11, color: '#b45309', marginTop: 3 }}>분류 미기입 — ‘수정’에서 자료 유형·영역을 채워 주세요</span>}
                  </div>
                  <div style={{ width: 170, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 6, background: '#f1f5f9', color: '#475569' }}>{rec.field}{rec.area ? ` › ${rec.area}` : ''}</span>
                    <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 6, background: '#eff6ff', color: '#1d4ed8' }}>{rec.license}</span>
                  </div>
                  <div style={{ width: 92, fontSize: 13, color: '#475569' }}>{rec.org}</div>
                  <div style={{ width: 64, fontSize: 13, color: '#64748b' }}>{rec.date}</div>
                  <div style={{ width: 72 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 999, background: meta.bg, color: meta.fg }}>{meta.label}</span>
                  </div>
                  <div style={{ width: 240, display: 'flex', gap: 6, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                    {confirmId === rec.id ? (
                      <>
                        <span style={{ fontSize: 12, color: '#b91c1c', alignSelf: 'center' }}>삭제할까요?</span>
                        <button type="button" disabled={busy} onClick={() => remove(rec.id)} style={dangerBtn}>삭제</button>
                        <button type="button" onClick={() => setConfirmId(null)} style={ghostBtn}>취소</button>
                      </>
                    ) : (
                      <>
                        {(TRANSITIONS[rec.status] ?? []).map((t) => (
                          <button key={t.to} type="button" disabled={busy} onClick={() => changeStatus(rec, t.to)} style={t.to === 'published' ? primarySmBtn : ghostBtn}>
                            {t.label}
                          </button>
                        ))}
                        <button type="button" disabled={busy} onClick={() => openEdit(rec)} style={ghostBtn}>수정</button>
                        <button type="button" disabled={busy} onClick={() => setConfirmId(rec.id)} style={ghostBtn}>삭제</button>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}

// ───────────────────────── 자료 폼(등록/수정 공용) ─────────────────────────

function RecordForm({
  initial,
  editing,
  onSubmit,
  onCancel,
}: {
  initial: RecordInput | null;
  editing: boolean;
  onSubmit: (input: RecordInput) => Promise<void>;
  onCancel: () => void;
}) {
  const [f, setF] = useState<RecordInput>(
    initial ?? {
      title: '', field: '', license: '제1유형', org: '', date: '', url: '',
      kind: '정책', area: '', sub_keywords: '', hashtags: '', summary: '', node_ids: '',
    },
  );
  const [err, setErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = (k: keyof RecordInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF((prev) => ({ ...prev, [k]: e.target.value }));

  // 분야를 바꾸면, 그 분야에 없는 영역은 비운다
  const setField = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const field = e.target.value;
    setF((prev) => ({ ...prev, field, area: areasFor(field).includes(prev.area ?? '') ? prev.area : '' }));
  };

  const opt = (v?: string) => (v && v.trim() ? v.trim() : undefined);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setSaving(true);
    try {
      const payload: RecordInput = {
        title: f.title.trim(),
        field: f.field.trim(),
        license: f.license.trim(),
        org: f.org.trim(),
        date: f.date.trim(),
        url: opt(f.url),
        kind: opt(f.kind),
        area: opt(f.area),
        sub_keywords: opt(f.sub_keywords),
        hashtags: opt(f.hashtags),
        summary: opt(f.summary),
        node_ids: opt(f.node_ids),
      };
      await onSubmit(payload);
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : '저장에 실패했습니다.');
      setSaving(false);
    }
  };

  // 예전에 자유 입력으로 넣은 분야값('가족 - 고령화' 등)도 선택지에 보이게 한다
  const fieldOptions = f.field && !FIELDS.includes(f.field) ? [f.field, ...FIELDS] : FIELDS;

  return (
    <form onSubmit={submit} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20, marginBottom: 16 }}>
      <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>{editing ? '자료 수정' : '새 자료 등록'}</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
        <Select label="자료 유형" required value={f.kind ?? ''} onChange={set('kind')} options={[...KINDS]} />
        <Select label="분야 (10대)" required value={f.field} onChange={setField} options={fieldOptions} />
        <Select label="영역 (43개)" required value={f.area ?? ''} onChange={set('area')} options={areasFor(f.field)} disabled={!f.field} />
        <Select label="공공누리 유형" required value={f.license} onChange={set('license')} options={LICENSES} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginTop: 12 }}>
        <Field label="제목" required value={f.title} onChange={set('title')} />
        <Field label="발행기관" required value={f.org} onChange={set('org')} placeholder="보건복지부 · 과학기술정보통신부 …" />
        <Field label="발행 시점" required value={f.date} onChange={set('date')} placeholder="2026.10.13" />
        <Field label="원문 URL" value={f.url ?? ''} onChange={set('url')} placeholder="https://… (기관 게시판 원문)" />
        <Field label="하위 키워드 (쉼표 구분)" value={f.sub_keywords ?? ''} onChange={set('sub_keywords')} placeholder="돌봄인력 부족, 독거노인" />
        <Field label="해시태그 (쉼표 구분)" value={f.hashtags ?? ''} onChange={set('hashtags')} placeholder="돌봄로봇, AI 돌봄" />
        <Field label="근거 노드ID (괄호 = 간접)" value={f.node_ids ?? ''} onChange={set('node_ids')} placeholder="C04, E01, (C05)" />
      </div>
      <label style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 12 }}>
        <span style={fieldLabel}>요약 (2~3줄)</span>
        <textarea value={f.summary ?? ''} onChange={set('summary')} rows={3} style={{ ...input, resize: 'vertical', lineHeight: 1.6 }} />
      </label>

      {err && (
        <div role="alert" style={{ fontSize: 13, color: '#b91c1c', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '9px 12px', marginTop: 14 }}>
          {err}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
        <button type="button" onClick={onCancel} style={ghostBtn}>취소</button>
        <button type="submit" disabled={saving} style={{ ...primaryBtn, opacity: saving ? 0.6 : 1 }}>
          {saving ? '저장 중…' : editing ? '수정 저장' : '등록(작성 중)'}
        </button>
      </div>
      {!editing && (
        <p style={{ fontSize: 12, color: '#64748b', margin: '12px 0 0' }}>
          새 자료는 ‘작성 중’으로 등록됩니다. 검토 후 발행하면 공개 자료실에 노출됩니다.
        </p>
      )}
    </form>
  );
}

// ───────────────────────── 엑셀 일괄 등록 ─────────────────────────
// 원본 플랫폼의 '일괄등록 양식' 업로드를 계승. 검토가 끝난 행만 양식에 옮겨 올리면 전부 '작성 중'으로 들어온다.

function BulkUploadPanel({
  onDone,
  onAuthError,
  onCancel,
}: {
  onDone: (created: number) => Promise<void>;
  onAuthError: () => void;
  onCancel: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [rowErrors, setRowErrors] = useState<{ row: number; messages: string[] }[]>([]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setErr('업로드할 .xlsx 파일을 선택해 주세요.');
      return;
    }
    setErr(null);
    setRowErrors([]);
    setBusy(true);
    try {
      const result = await bulkUpload(file);
      if (result.errors.length > 0) {
        setRowErrors(result.errors);
        setErr(`오류가 있는 행이 ${result.errors.length}개 있어 아무것도 등록하지 않았습니다. 고친 뒤 다시 올려 주세요.`);
      } else {
        await onDone(result.created);
      }
    } catch (ex) {
      if (ex instanceof AdminApiError && ex.status === 401) {
        onAuthError();
        return;
      }
      setErr(ex instanceof Error ? ex.message : '업로드에 실패했습니다.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20, marginBottom: 16 }}>
      <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>엑셀 일괄 등록</div>
      <p style={{ fontSize: 13, color: '#475569', margin: '0 0 14px', lineHeight: 1.6 }}>
        검토를 마친 자료를 일괄등록 양식에 옮겨 올리면 모두 ‘작성 중’으로 들어옵니다. 한 행이라도 오류가 있으면 전체가 등록되지 않습니다.{' '}
        <a href="/templates/safelife-atlas_bulk_template.xlsx" download style={{ color: '#b45309', fontWeight: 600 }}>
          빈 양식 내려받기
        </a>
      </p>
      <label style={{ display: 'flex', flexDirection: 'column', gap: 6, maxWidth: 420 }}>
        <span style={fieldLabel}>일괄등록 양식 (.xlsx)</span>
        <input ref={fileRef} type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" style={{ fontSize: 13 }} />
      </label>

      {err && (
        <div role="alert" style={{ fontSize: 13, color: '#b91c1c', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '9px 12px', marginTop: 14 }}>
          {err}
          {rowErrors.length > 0 && (
            <ul style={{ margin: '8px 0 0', paddingLeft: 18 }}>
              {rowErrors.map((r) => (
                <li key={r.row}>{r.row}행: {r.messages.join(' ')}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
        <button type="button" onClick={onCancel} style={ghostBtn}>닫기</button>
        <button type="submit" disabled={busy} style={{ ...primaryBtn, opacity: busy ? 0.6 : 1 }}>
          {busy ? '올리는 중…' : '업로드(작성 중으로 등록)'}
        </button>
      </div>
    </form>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
  required,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: string[];
  required?: boolean;
  disabled?: boolean;
}) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span style={fieldLabel}>
        {label}
        {required && <span style={{ color: '#dc2626' }}> *</span>}
      </span>
      <select value={value} onChange={onChange} required={required} disabled={disabled} style={input}>
        <option value="">선택</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  required,
}: {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span style={fieldLabel}>
        {label}
        {required && <span style={{ color: '#dc2626' }}> *</span>}
      </span>
      <input type="text" value={value} onChange={onChange} placeholder={placeholder} required={required} style={input} />
    </label>
  );
}

// ───────────────────────── 스타일 토큰 ─────────────────────────

const shell = {
  page: {
    minHeight: '100%',
    background: '#f8fafc',
    fontFamily: "system-ui, 'Segoe UI', Roboto, sans-serif",
    color: '#0f172a',
  } as React.CSSProperties,
};

const fieldLabel: React.CSSProperties = { fontSize: 12, fontWeight: 600, color: '#475569' };

const input: React.CSSProperties = {
  fontFamily: 'inherit',
  fontSize: 14,
  padding: '9px 12px',
  border: '1px solid #cbd5e1',
  borderRadius: 8,
  color: '#0f172a',
  background: '#fff',
};

const primaryBtn: React.CSSProperties = {
  fontFamily: 'inherit',
  fontSize: 14,
  fontWeight: 600,
  padding: '9px 16px',
  borderRadius: 8,
  border: 'none',
  background: '#0f172a',
  color: '#fff',
  cursor: 'pointer',
};

const primarySmBtn: React.CSSProperties = {
  fontFamily: 'inherit',
  fontSize: 12,
  fontWeight: 600,
  padding: '6px 11px',
  borderRadius: 7,
  border: '1px solid #15803d',
  background: '#15803d',
  color: '#fff',
  cursor: 'pointer',
};

const ghostBtn: React.CSSProperties = {
  fontFamily: 'inherit',
  fontSize: 12,
  fontWeight: 500,
  padding: '6px 11px',
  borderRadius: 7,
  border: '1px solid #e2e8f0',
  background: '#fff',
  color: '#475569',
  cursor: 'pointer',
};

const ghostBtnDark: React.CSSProperties = {
  fontFamily: 'inherit',
  fontSize: 13,
  fontWeight: 500,
  padding: '6px 12px',
  borderRadius: 7,
  border: '1px solid #334155',
  background: 'transparent',
  color: '#cbd5e1',
  cursor: 'pointer',
};

const dangerBtn: React.CSSProperties = {
  fontFamily: 'inherit',
  fontSize: 12,
  fontWeight: 600,
  padding: '6px 11px',
  borderRadius: 7,
  border: '1px solid #dc2626',
  background: '#dc2626',
  color: '#fff',
  cursor: 'pointer',
};

const emptyBox: React.CSSProperties = {
  padding: '48px 20px',
  textAlign: 'center',
  color: '#64748b',
  fontSize: 14,
};

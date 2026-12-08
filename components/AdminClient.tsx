'use client';

import { useEffect, useId, useState } from 'react';
import {
  AlertCircle,
  BookHeart,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  ListChecks,
  Lock,
  LogOut,
  Mail,
  Music,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import type { AdminContent } from '@/lib/adminContent';
import { DEFAULT_MUSIC_URL } from '@/lib/siteDefaults';
import type { ContentStatus, Letter, Plan, QuizQuestion } from '@/lib/types';

type Tab = 'letters' | 'quiz_questions' | 'plans' | 'site_settings';

interface Notice {
  kind: 'success' | 'error';
  text: string;
}

const TABS: Array<{ key: Tab; label: string; icon: typeof Mail }> = [
  { key: 'letters', label: 'Kotak Surat', icon: Mail },
  { key: 'quiz_questions', label: 'Mini Quiz', icon: HelpCircle },
  { key: 'plans', label: 'Rencana & Wishlist', icon: ListChecks },
  { key: 'site_settings', label: 'Pesan Utama & Musik', icon: Music },
];

const EMPTY_DATA: AdminContent = {
  memories: [],
  letters: [],
  memory_cards: [],
  quiz_questions: [],
  plans: [],
  desk_polaroids: [],
  site_settings: null,
};

const STATUS_BADGE: Record<ContentStatus, { label: string; cls: string }> = {
  active: { label: 'Published', cls: 'bg-[#E8F4EE] text-[#1E563B]' },
  draft: { label: 'Draft', cls: 'bg-[#F5E7DD] text-[#9E5233]' },
  hidden: { label: 'Hidden', cls: 'bg-[#E6E0D6] text-[#574F47]' },
};

export default function AdminClient({
  authenticated: initialAuth,
  initialData,
  initialError = '',
}: {
  authenticated: boolean;
  initialData?: AdminContent | null;
  initialError?: string;
}) {
  const passwordId = useId();
  const [authenticated, setAuthenticated] = useState(initialAuth);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState(initialError);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<Tab>('letters');
  const [data, setData] = useState<AdminContent>(initialData || EMPTY_DATA);
  const [notice, setNotice] = useState<Notice | null>(null);

  // Letter form state
  const [editLetterId, setEditLetterId] = useState<string | null>(null);
  const [letterTitle, setLetterTitle] = useState('');
  const [letterLabel, setLetterLabel] = useState('');
  const [letterBody, setLetterBody] = useState('');
  const [letterStatus, setLetterStatus] = useState<ContentStatus>('active');

  // Quiz form state
  const [editQuizId, setEditQuizId] = useState<string | null>(null);
  const [qText, setQText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctOpt, setCorrectOpt] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [qFeedback, setQFeedback] = useState('');
  const [qStatus, setQStatus] = useState<ContentStatus>('active');

  // Plan form state
  const [editPlanId, setEditPlanId] = useState<string | null>(null);
  const [planTitle, setPlanTitle] = useState('');
  const [planNote, setPlanNote] = useState('');
  const [planStage, setPlanStage] = useState<Plan['plan_status']>('ingin_dilakukan');
  const [planStatus, setPlanStatus] = useState<ContentStatus>('active');

  // Settings form state
  const [birthdayMsg, setBirthdayMsg] = useState(initialData?.site_settings?.birthday_message || '');
  const [finalMsg, setFinalMsg] = useState(initialData?.site_settings?.final_message || '');
  const [musicUrl, setMusicUrl] = useState(initialData?.site_settings?.music_url || DEFAULT_MUSIC_URL);

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(null), 4500);
    return () => window.clearTimeout(id);
  }, [notice]);

  function syncSettingsFrom(content: AdminContent) {
    setBirthdayMsg(content.site_settings?.birthday_message || '');
    setFinalMsg(content.site_settings?.final_message || '');
    setMusicUrl(content.site_settings?.music_url || DEFAULT_MUSIC_URL);
  }

  async function reloadContent() {
    setRefreshing(true);
    try {
      const res = await fetch('/api/admin/content', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal memuat konten admin.');
      setData(json as AdminContent);
      syncSettingsFrom(json as AdminContent);
    } catch (err) {
      setNotice({ kind: 'error', text: err instanceof Error ? err.message : 'Gagal memuat data.' });
    } finally {
      setRefreshing(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Password admin salah.');
      setPassword('');
      setAuthenticated(true);
      if (json.content) {
        setData(json.content as AdminContent);
        syncSettingsFrom(json.content as AdminContent);
      } else {
        await reloadContent();
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Login gagal.');
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    setData(EMPTY_DATA);
    setAuthenticated(false);
  }

  async function mutateResource(
    resource: Tab,
    method: 'POST' | 'PUT' | 'DELETE',
    body?: Record<string, unknown>,
    id?: string
  ) {
    const url = id ? `/api/admin/content/${resource}/${id}` : `/api/admin/content/${resource}`;
    const res = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error((json as { error?: string }).error || 'Permintaan gagal diproses.');
    await reloadContent();
  }

  // Letter handlers
  function resetLetterForm() {
    setEditLetterId(null);
    setLetterTitle('');
    setLetterLabel('');
    setLetterBody('');
    setLetterStatus('active');
  }

  async function saveLetter(e: React.FormEvent) {
    e.preventDefault();
    try {
      await mutateResource(
        'letters',
        editLetterId ? 'PUT' : 'POST',
        {
          title: letterTitle,
          unlock_label: letterLabel,
          body: letterBody,
          status: letterStatus,
        },
        editLetterId ?? undefined
      );
      setNotice({
        kind: 'success',
        text: editLetterId
          ? 'Surat berhasil diperbarui di Kotak Surat.'
          : 'Surat baru ditambahkan ke Kotak Surat.',
      });
      resetLetterForm();
    } catch (err) {
      setNotice({ kind: 'error', text: err instanceof Error ? err.message : 'Gagal menyimpan surat.' });
    }
  }

  function startEditLetter(l: Letter) {
    setEditLetterId(l.id);
    setLetterTitle(l.title);
    setLetterLabel(l.unlock_label || '');
    setLetterBody(l.body);
    setLetterStatus(l.status);
  }

  // Quiz handlers
  function resetQuizForm() {
    setEditQuizId(null);
    setQText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setCorrectOpt('A');
    setQFeedback('');
    setQStatus('active');
  }

  async function saveQuiz(e: React.FormEvent) {
    e.preventDefault();
    try {
      await mutateResource(
        'quiz_questions',
        editQuizId ? 'PUT' : 'POST',
        {
          question: qText,
          option_a: optA,
          option_b: optB,
          option_c: optC,
          option_d: optD,
          correct_option: correctOpt,
          feedback: qFeedback,
          status: qStatus,
        },
        editQuizId ?? undefined
      );
      setNotice({
        kind: 'success',
        text: editQuizId ? 'Pertanyaan quiz diperbarui.' : 'Pertanyaan quiz baru ditambahkan.',
      });
      resetQuizForm();
    } catch (err) {
      setNotice({ kind: 'error', text: err instanceof Error ? err.message : 'Gagal menyimpan quiz.' });
    }
  }

  function startEditQuiz(q: QuizQuestion) {
    setEditQuizId(q.id);
    setQText(q.question);
    setOptA(q.option_a);
    setOptB(q.option_b);
    setOptC(q.option_c);
    setOptD(q.option_d);
    setCorrectOpt(q.correct_option);
    setQFeedback(q.feedback || '');
    setQStatus(q.status);
  }

  // Plan handlers
  function resetPlanForm() {
    setEditPlanId(null);
    setPlanTitle('');
    setPlanNote('');
    setPlanStage('ingin_dilakukan');
    setPlanStatus('active');
  }

  async function savePlan(e: React.FormEvent) {
    e.preventDefault();
    try {
      await mutateResource(
        'plans',
        editPlanId ? 'PUT' : 'POST',
        {
          title: planTitle,
          note: planNote,
          plan_status: planStage,
          status: planStatus,
        },
        editPlanId ?? undefined
      );
      setNotice({
        kind: 'success',
        text: editPlanId ? 'Rencana diperbarui.' : 'Rencana baru ditambahkan.',
      });
      resetPlanForm();
    } catch (err) {
      setNotice({ kind: 'error', text: err instanceof Error ? err.message : 'Gagal menyimpan rencana.' });
    }
  }

  function startEditPlan(p: Plan) {
    setEditPlanId(p.id);
    setPlanTitle(p.title);
    setPlanNote(p.note || '');
    setPlanStage(p.plan_status);
    setPlanStatus(p.status);
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    try {
      await mutateResource('site_settings', 'PUT', {
        birthday_message: birthdayMsg,
        final_message: finalMsg,
        music_url: musicUrl,
      });
      setNotice({ kind: 'success', text: 'Pesan utama ulang tahun & musik berhasil disimpan.' });
    } catch (err) {
      setNotice({ kind: 'error', text: err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.' });
    }
  }

  if (!authenticated) {
    return (
      <main className="flex min-h-[100dvh] items-center justify-center bg-[#F5F0E8] px-4 py-12 text-[#1C1A18]">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md rounded-3xl border border-[#DFD5C5] bg-white p-7 shadow-xl sm:p-9"
        >
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F8EAE2] text-[#C96F4B]">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-xs font-semibold text-[#9E5233]">
            Panel Admin · Pulau Mini-Bali
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#1C1A18]">Untuk Nona</h1>
          <p className="mt-2 text-sm text-[#574F47]">
            Masuk untuk menulis surat di Kotak Surat, menyusun Mini Quiz, Rencana, dan Pesan Utama ulang tahun.
          </p>

          <label className="label mt-6" htmlFor={passwordId}>
            Password Admin
          </label>
          <input
            id={passwordId}
            className="input"
            required
            aria-invalid={Boolean(authError)}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan password admin"
            autoComplete="current-password"
          />

          {authError && (
            <p
              role="alert"
              className="mt-3 flex items-center gap-2 rounded-xl border border-[#D95B4A] bg-[#FCECE9] px-3.5 py-2.5 text-xs font-semibold text-[#8C281C]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {authError}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 min-h-[46px] w-full rounded-full bg-[#C96F4B] px-5 text-sm font-semibold text-white transition hover:bg-[#A55333] disabled:opacity-60"
          >
            {loading ? 'Memeriksa...' : 'Masuk ke Panel Admin'}
          </button>
        </form>
      </main>
    );
  }

  const publishedLetters = data.letters.filter((l) => l.status === 'active').length;

  return (
    <main className="min-h-[100dvh] bg-[#F5F0E8] px-4 py-6 text-[#1C1A18] sm:px-6 lg:px-10">
      {/* Floating Alert Toast */}
      {notice && (
        <div
          role={notice.kind === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={`animate-toast-in fixed left-1/2 top-4 z-50 flex w-[calc(100vw-24px)] max-w-md -translate-x-1/2 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-sm font-medium shadow-xl ${
            notice.kind === 'success'
              ? 'border-[#2F6E4E] bg-[#1C1A18] text-[#F5F0E8]'
              : 'border-[#D95B4A] bg-[#2B1411] text-[#FFF4F2]'
          }`}
        >
          {notice.kind === 'success' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[#68C794]" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-5 w-5 shrink-0 text-[#FF9E91]" aria-hidden="true" />
          )}
          <span className="flex-1 text-xs sm:text-sm">{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Tutup pemberitahuan"
            className="flex min-h-[32px] min-w-[32px] items-center justify-center rounded-full hover:bg-white/15"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="mx-auto max-w-6xl">
        {/* Top Header */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#DFD5C5] pb-5">
          <div>
            <p className="text-xs font-semibold text-[#9E5233]">
              Untuk Nona · Panel Pulau Mini-Bali
            </p>
            <h1 className="mt-1 font-serif text-2xl font-semibold sm:text-3xl">
              Halo Alex, Kelola Kotak Surat &amp; Isi Pulau
            </h1>
            <p className="mt-1 text-sm text-[#574F47]">
              {publishedLetters} surat siap tampil di Kotak Surat setelah Nona meniup lilin di Gunung Batur.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/?preview=unlocked"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#CFC3B0] bg-white px-4 text-xs font-semibold text-[#1C1A18] hover:border-[#C96F4B]"
            >
              <ExternalLink className="h-4 w-4 text-[#C96F4B]" aria-hidden="true" />
              Preview Pulau 3D
            </a>
            <a
              href="/?preview=unlocked&finale=letters"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#C96F4B] px-4 text-xs font-semibold text-white hover:bg-[#A55333]"
            >
              <BookHeart className="h-4 w-4" aria-hidden="true" />
              Preview Kotak Surat
            </a>
            <button
              type="button"
              disabled={refreshing}
              onClick={() => void reloadContent()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#CFC3B0] bg-white px-3.5 text-xs font-semibold text-[#1C1A18] hover:border-[#C96F4B]"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#1C1A18] px-4 text-xs font-semibold text-[#F5F0E8] hover:bg-[#342F2B]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Logout
            </button>
          </div>
        </header>

        {/* Responsive Navigation Tabs (Horizontal Pills on Phone/Tablet, Sidebar on Desktop) */}
        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          <nav
            aria-label="Menu CMS Pulau Mini-Bali"
            className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible"
          >
            {TABS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setTab(item.key)}
                  className={`inline-flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-xl px-4 text-left text-sm font-semibold transition ${
                    active
                      ? 'bg-[#1C1A18] text-[#F5F0E8] shadow-sm'
                      : 'border border-[#DFD5C5] bg-white text-[#1C1A18] hover:border-[#C96F4B]'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? 'text-[#F2C567]' : 'text-[#C96F4B]'}`} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Main Content Panel */}
          <section className="space-y-6">
            {tab === 'letters' && (
              <>
                <form
                  onSubmit={saveLetter}
                  className="rounded-2xl border border-[#DFD5C5] bg-white p-5 shadow-sm sm:p-6"
                >
                  <h2 className="font-serif text-xl font-semibold">
                    {editLetterId ? 'Edit Surat di Kotak Surat' : 'Tulis Surat Baru untuk Kotak Surat'}
                  </h2>
                  <p className="mt-1 text-xs text-[#574F47]">
                    Setiap surat berstatus <strong>Published</strong> otomatis muncul sebagai amplop di dalam Kotak Surat setelah Nona meniup lilin di Puncak Gunung Batur 1717 mdpl.
                  </p>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="label" htmlFor="letter-title">
                        Judul Amplop / Surat
                      </label>
                      <input
                        id="letter-title"
                        className="input"
                        required
                        value={letterTitle}
                        onChange={(e) => setLetterTitle(e.target.value)}
                        placeholder="Contoh: Untuk Hari Ketika Kamu Lelah"
                      />
                    </div>
                    <div>
                      <label className="label" htmlFor="letter-label">
                        Label Kecil di Atas Amplop
                      </label>
                      <input
                        id="letter-label"
                        className="input"
                        value={letterLabel}
                        onChange={(e) => setLetterLabel(e.target.value)}
                        placeholder="Contoh: Buka saat rindu · Surat #02"
                      />
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="label" htmlFor="letter-body">
                      Isi Surat
                    </label>
                    <textarea
                      id="letter-body"
                      className="input min-h-[150px]"
                      required
                      value={letterBody}
                      onChange={(e) => setLetterBody(e.target.value)}
                      placeholder="Tulis surat dari hatimu untuk Nona..."
                    />
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <select
                      aria-label="Status publikasi surat"
                      className="input w-auto min-w-[160px]"
                      value={letterStatus}
                      onChange={(e) => setLetterStatus(e.target.value as ContentStatus)}
                    >
                      <option value="active">Published (Tampil)</option>
                      <option value="draft">Draft</option>
                      <option value="hidden">Hidden</option>
                    </select>
                    <div className="flex items-center gap-2">
                      {editLetterId && (
                        <button
                          type="button"
                          onClick={resetLetterForm}
                          className="min-h-[44px] rounded-full border border-[#CFC3B0] bg-white px-4 text-xs font-semibold"
                        >
                          Batal Edit
                        </button>
                      )}
                      <button
                        type="submit"
                        className="min-h-[44px] rounded-full bg-[#C96F4B] px-5 text-xs font-semibold text-white hover:bg-[#A55333]"
                      >
                        {editLetterId ? 'Simpan Perubahan' : 'Masukkan ke Kotak Surat'}
                      </button>
                    </div>
                  </div>
                </form>

                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#574F47]">
                    Daftar Amplop di Kotak Surat ({data.letters.length})
                  </h3>
                  {data.letters.map((l) => (
                    <div
                      key={l.id}
                      className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-[#DFD5C5] bg-white p-4 shadow-sm"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[l.status].cls}`}
                          >
                            {STATUS_BADGE[l.status].label}
                          </span>
                          {l.unlock_label && (
                            <span className="text-xs text-[#6B5F54]">{l.unlock_label}</span>
                          )}
                        </div>
                        <h4 className="mt-1 font-serif text-lg font-semibold">{l.title}</h4>
                        <p className="mt-1 line-clamp-2 text-xs text-[#574F47]">{l.body}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEditLetter(l)}
                          className="min-h-[40px] rounded-full border border-[#CFC3B0] bg-[#FAF7F2] px-3.5 text-xs font-semibold hover:border-[#C96F4B]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void mutateResource('letters', 'DELETE', undefined, l.id)
                              .then(() => setNotice({ kind: 'success', text: 'Surat dihapus.' }))
                              .catch((err) =>
                                setNotice({
                                  kind: 'error',
                                  text: err instanceof Error ? err.message : 'Gagal menghapus surat.',
                                })
                              )
                          }
                          aria-label={`Hapus surat ${l.title}`}
                          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[#E5B8B0] bg-[#FCECE9] text-[#8C281C] hover:bg-[#F7D7D1]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {tab === 'quiz_questions' && (
              <>
                <form
                  onSubmit={saveQuiz}
                  className="rounded-2xl border border-[#DFD5C5] bg-white p-5 shadow-sm sm:p-6"
                >
                  <h2 className="font-serif text-xl font-semibold">
                    {editQuizId ? 'Edit Pertanyaan Quiz' : 'Tambah Pertanyaan Mini Quiz'}
                  </h2>
                  <div className="mt-4 space-y-3">
                    <div>
                      <label className="label" htmlFor="q-text">Pertanyaan</label>
                      <input id="q-text" className="input" required value={qText} onChange={(e) => setQText(e.target.value)} />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="label" htmlFor="q-a">Pilihan A</label>
                        <input id="q-a" className="input" required value={optA} onChange={(e) => setOptA(e.target.value)} />
                      </div>
                      <div>
                        <label className="label" htmlFor="q-b">Pilihan B</label>
                        <input id="q-b" className="input" required value={optB} onChange={(e) => setOptB(e.target.value)} />
                      </div>
                      <div>
                        <label className="label" htmlFor="q-c">Pilihan C</label>
                        <input id="q-c" className="input" required value={optC} onChange={(e) => setOptC(e.target.value)} />
                      </div>
                      <div>
                        <label className="label" htmlFor="q-d">Pilihan D</label>
                        <input id="q-d" className="input" required value={optD} onChange={(e) => setOptD(e.target.value)} />
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="label" htmlFor="q-correct">Jawaban Benar</label>
                        <select id="q-correct" className="input" value={correctOpt} onChange={(e) => setCorrectOpt(e.target.value as 'A' | 'B' | 'C' | 'D')}>
                          <option value="A">A</option>
                          <option value="B">B</option>
                          <option value="C">C</option>
                          <option value="D">D</option>
                        </select>
                      </div>
                      <div>
                        <label className="label" htmlFor="q-status">Status</label>
                        <select id="q-status" className="input" value={qStatus} onChange={(e) => setQStatus(e.target.value as ContentStatus)}>
                          <option value="active">Published</option>
                          <option value="draft">Draft</option>
                          <option value="hidden">Hidden</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="label" htmlFor="q-fb">Pesan Balasan Setelah Menjawab</label>
                      <input id="q-fb" className="input" value={qFeedback} onChange={(e) => setQFeedback(e.target.value)} />
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      {editQuizId && (
                        <button type="button" onClick={resetQuizForm} className="min-h-[44px] rounded-full border border-[#CFC3B0] px-4 text-xs font-semibold">
                          Batal
                        </button>
                      )}
                      <button type="submit" className="min-h-[44px] rounded-full bg-[#C96F4B] px-5 text-xs font-semibold text-white hover:bg-[#A55333]">
                        {editQuizId ? 'Simpan Quiz' : 'Tambah Quiz'}
                      </button>
                    </div>
                  </div>
                </form>

                <div className="space-y-2.5">
                  {data.quiz_questions.map((q) => (
                    <div key={q.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DFD5C5] bg-white p-4">
                      <div className="min-w-0 flex-1">
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[q.status].cls}`}>
                          {STATUS_BADGE[q.status].label} · Jawaban {q.correct_option}
                        </span>
                        <p className="mt-1 font-semibold text-sm">{q.question}</p>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => startEditQuiz(q)} className="min-h-[40px] rounded-full border border-[#CFC3B0] px-3.5 text-xs font-semibold">
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void mutateResource('quiz_questions', 'DELETE', undefined, q.id)
                              .then(() => setNotice({ kind: 'success', text: 'Quiz dihapus.' }))
                              .catch((err) => setNotice({ kind: 'error', text: err instanceof Error ? err.message : 'Gagal menghapus quiz.' }))
                          }
                          aria-label={`Hapus quiz ${q.question}`}
                          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[#E5B8B0] bg-[#FCECE9] text-[#8C281C]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {tab === 'plans' && (
              <>
                <form
                  onSubmit={savePlan}
                  className="rounded-2xl border border-[#DFD5C5] bg-white p-5 shadow-sm sm:p-6"
                >
                  <h2 className="font-serif text-xl font-semibold">
                    {editPlanId ? 'Edit Rencana' : 'Tambah Rencana & Wishlist'}
                  </h2>
                  <div className="mt-4 space-y-3">
                    <div>
                      <label className="label" htmlFor="p-title">Judul Rencana</label>
                      <input id="p-title" className="input" required value={planTitle} onChange={(e) => setPlanTitle(e.target.value)} />
                    </div>
                    <div>
                      <label className="label" htmlFor="p-note">Catatan</label>
                      <textarea id="p-note" className="input min-h-[90px]" value={planNote} onChange={(e) => setPlanNote(e.target.value)} />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="label" htmlFor="p-stage">Tahap Rencana</label>
                        <select id="p-stage" className="input" value={planStage} onChange={(e) => setPlanStage(e.target.value as Plan['plan_status'])}>
                          <option value="ingin_dilakukan">Ingin Dilakukan</option>
                          <option value="direncanakan">Direncanakan</option>
                          <option value="tercapai">Sudah Tercapai</option>
                        </select>
                      </div>
                      <div>
                        <label className="label" htmlFor="p-status">Status Publikasi</label>
                        <select id="p-status" className="input" value={planStatus} onChange={(e) => setPlanStatus(e.target.value as ContentStatus)}>
                          <option value="active">Published</option>
                          <option value="draft">Draft</option>
                          <option value="hidden">Hidden</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      {editPlanId && (
                        <button type="button" onClick={resetPlanForm} className="min-h-[44px] rounded-full border border-[#CFC3B0] px-4 text-xs font-semibold">
                          Batal
                        </button>
                      )}
                      <button type="submit" className="min-h-[44px] rounded-full bg-[#C96F4B] px-5 text-xs font-semibold text-white hover:bg-[#A55333]">
                        {editPlanId ? 'Simpan Rencana' : 'Tambah Rencana'}
                      </button>
                    </div>
                  </div>
                </form>

                <div className="space-y-2.5">
                  {data.plans.map((p) => (
                    <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DFD5C5] bg-white p-4">
                      <div className="min-w-0 flex-1">
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[p.status].cls}`}>
                          {STATUS_BADGE[p.status].label}
                        </span>
                        <p className="mt-1 font-semibold text-sm">{p.title}</p>
                        {p.note && <p className="text-xs text-[#574F47]">{p.note}</p>}
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => startEditPlan(p)} className="min-h-[40px] rounded-full border border-[#CFC3B0] px-3.5 text-xs font-semibold">
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void mutateResource('plans', 'DELETE', undefined, p.id)
                              .then(() => setNotice({ kind: 'success', text: 'Rencana dihapus.' }))
                              .catch((err) => setNotice({ kind: 'error', text: err instanceof Error ? err.message : 'Gagal menghapus rencana.' }))
                          }
                          aria-label={`Hapus rencana ${p.title}`}
                          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[#E5B8B0] bg-[#FCECE9] text-[#8C281C]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {tab === 'site_settings' && (
              <form
                onSubmit={saveSettings}
                className="rounded-2xl border border-[#DFD5C5] bg-white p-5 shadow-sm sm:p-6"
              >
                <h2 className="font-serif text-xl font-semibold">Pesan Utama Ulang Tahun &amp; Musik</h2>
                <p className="mt-1 text-xs text-[#574F47]">
                  Pesan Utama menjadi amplop pertama di dalam Kotak Surat setelah tiup lilin.
                </p>
                <div className="mt-4 space-y-4">
                  <div>
                    <label className="label" htmlFor="s-bday">Kutipan Singkat Ulang Tahun</label>
                    <textarea id="s-bday" className="input min-h-[80px]" value={birthdayMsg} onChange={(e) => setBirthdayMsg(e.target.value)} />
                  </div>
                  <div>
                    <label className="label" htmlFor="s-final">Isi Surat Utama Penutup (Amplop #1)</label>
                    <textarea id="s-final" className="input min-h-[160px]" value={finalMsg} onChange={(e) => setFinalMsg(e.target.value)} />
                  </div>
                  <div>
                    <label className="label" htmlFor="s-music">URL Musik Latar</label>
                    <input id="s-music" className="input" value={musicUrl} onChange={(e) => setMusicUrl(e.target.value)} />
                  </div>
                  <div className="flex justify-end">
                    <button type="submit" className="min-h-[44px] rounded-full bg-[#C96F4B] px-6 text-xs font-semibold text-white hover:bg-[#A55333]">
                      Simpan Pengaturan
                    </button>
                  </div>
                </div>
              </form>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

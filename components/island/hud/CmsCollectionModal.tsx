'use client';

import { useEffect, useState } from 'react';
import { BookHeart, CheckCircle2, HelpCircle, ListChecks, X } from 'lucide-react';
import type { Letter, Plan, QuizQuestion } from '@/lib/types';
import { useIslandStore } from '@/store/useIslandStore';

interface CmsCollectionModalProps {
  letters: Letter[];
  quizQuestions: QuizQuestion[];
  plans: Plan[];
}

const PLAN_LABELS: Record<Plan['plan_status'], string> = {
  ingin_dilakukan: 'Ingin Dilakukan',
  direncanakan: 'Direncanakan',
  tercapai: 'Sudah Tercapai',
};

export function CmsCollectionModal({
  letters,
  quizQuestions,
  plans,
}: CmsCollectionModalProps) {
  const activeTab = useIslandStore((s) => s.activeCmsModal);
  const setActiveCmsModal = useIslandStore((s) => s.setActiveCmsModal);
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});

  useEffect(() => {
    if (!activeTab) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveCmsModal(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeTab, setActiveCmsModal]);

  if (!activeTab) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1A18]/80 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Koleksi Surat, Quiz, dan Rencana"
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveCmsModal(null);
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#DFD5C5] bg-[#F5F0E8] text-[#1C1A18] shadow-2xl">
        {/* Header & Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2D8C8] px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'letters'}
              onClick={() => setActiveCmsModal('letters')}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition ${
                activeTab === 'letters'
                  ? 'bg-[#1C1A18] text-[#F5F0E8]'
                  : 'border border-[#D8CEBE] bg-white text-[#1C1A18] hover:border-[#C96F4B]'
              }`}
            >
              <BookHeart className="h-4 w-4" />
              Surat ({letters.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'quiz'}
              onClick={() => setActiveCmsModal('quiz')}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition ${
                activeTab === 'quiz'
                  ? 'bg-[#1C1A18] text-[#F5F0E8]'
                  : 'border border-[#D8CEBE] bg-white text-[#1C1A18] hover:border-[#C96F4B]'
              }`}
            >
              <HelpCircle className="h-4 w-4" />
              Mini Quiz ({quizQuestions.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'plans'}
              onClick={() => setActiveCmsModal('plans')}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition ${
                activeTab === 'plans'
                  ? 'bg-[#1C1A18] text-[#F5F0E8]'
                  : 'border border-[#D8CEBE] bg-white text-[#1C1A18] hover:border-[#C96F4B]'
              }`}
            >
              <ListChecks className="h-4 w-4" />
              Rencana ({plans.length})
            </button>
          </div>
          <button
            type="button"
            onClick={() => setActiveCmsModal(null)}
            aria-label="Tutup koleksi"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#D8CEBE] bg-white hover:border-[#C96F4B]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {activeTab === 'letters' && (
            <div className="flex flex-col gap-4">
              {letters.length === 0 ? (
                <p className="rounded-xl border border-[#DFD5C5] bg-white p-5 text-sm text-[#645D55]">
                  Belum ada surat tambahan yang diterbitkan. Surat utama menanti di Puncak Gunung Batur 1717 mdpl.
                </p>
              ) : (
                letters.map((letter) => (
                  <article
                    key={letter.id}
                    className="rounded-xl border border-[#DFD5C5] bg-white p-5 shadow-sm"
                  >
                    {letter.unlock_label && (
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9E5233]">
                        {letter.unlock_label}
                      </p>
                    )}
                    <h3 className="mt-1 font-serif text-lg font-semibold text-[#1C1A18]">
                      {letter.title}
                    </h3>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#4A433B]">
                      {letter.body}
                    </p>
                  </article>
                ))
              )}
            </div>
          )}

          {activeTab === 'quiz' && (
            <div className="flex flex-col gap-4">
              {quizQuestions.length === 0 ? (
                <p className="rounded-xl border border-[#DFD5C5] bg-white p-5 text-sm text-[#645D55]">
                  Belum ada pertanyaan quiz yang aktif saat ini.
                </p>
              ) : (
                quizQuestions.map((q, idx) => {
                  const chosen = answers[q.id];
                  const isCorrect = chosen === q.correct_option;
                  const opts: Array<{ key: 'A' | 'B' | 'C' | 'D'; text: string }> = [
                    { key: 'A', text: q.option_a },
                    { key: 'B', text: q.option_b },
                    { key: 'C', text: q.option_c },
                    { key: 'D', text: q.option_d },
                  ];
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-[#DFD5C5] bg-white p-5 shadow-sm"
                    >
                      <p className="text-xs font-semibold text-[#9E5233]">Pertanyaan {idx + 1}</p>
                      <h3 className="mt-1 font-serif text-base font-semibold text-[#1C1A18]">
                        {q.question}
                      </h3>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {opts.map((opt) => {
                          const selected = chosen === opt.key;
                          let style =
                            'border-[#DFD5C5] bg-[#FAF7F2] text-[#1C1A18] hover:border-[#C96F4B]';
                          if (chosen) {
                            if (opt.key === q.correct_option) {
                              style = 'border-[#2F6E4E] bg-[#E8F4EE] text-[#1D4732]';
                            } else if (selected) {
                              style = 'border-[#B84A39] bg-[#FCECE9] text-[#7D2B1F]';
                            }
                          }
                          return (
                            <button
                              key={opt.key}
                              type="button"
                              onClick={() =>
                                setAnswers((prev) => ({ ...prev, [q.id]: opt.key }))
                              }
                              className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-left text-xs font-medium transition ${style}`}
                            >
                              <span className="mr-1.5 font-bold">{opt.key}.</span>
                              {opt.text}
                            </button>
                          );
                        })}
                      </div>
                      {chosen && (
                        <p
                          className={`mt-3 text-xs font-medium ${
                            isCorrect ? 'text-[#2F6E4E]' : 'text-[#A55333]'
                          }`}
                        >
                          {isCorrect ? 'Benar sekali!' : `Jawaban yang tepat: ${q.correct_option}.`}{' '}
                          {q.feedback ?? ''}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {activeTab === 'plans' && (
            <div className="flex flex-col gap-3">
              {plans.length === 0 ? (
                <p className="rounded-xl border border-[#DFD5C5] bg-white p-5 text-sm text-[#645D55]">
                  Daftar rencana petualangan baru sedang disiapkan.
                </p>
              ) : (
                plans.map((plan) => (
                  <div
                    key={plan.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#DFD5C5] bg-white p-4 shadow-sm"
                  >
                    <div className="min-w-0">
                      <h3 className="font-serif text-base font-semibold text-[#1C1A18]">
                        {plan.title}
                      </h3>
                      {plan.note && (
                        <p className="mt-1 text-xs leading-relaxed text-[#645D55]">{plan.note}</p>
                      )}
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold ${
                        plan.plan_status === 'tercapai'
                          ? 'bg-[#E8F4EE] text-[#2F6E4E]'
                          : 'bg-[#F5E7DD] text-[#9E5233]'
                      }`}
                    >
                      {plan.plan_status === 'tercapai' && <CheckCircle2 className="h-3 w-3" />}
                      {PLAN_LABELS[plan.plan_status]}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Heart,
  Mail,
  MailOpen,
  RotateCcw,
  X,
} from 'lucide-react';
import { FINALE_FALLBACK_LETTER } from '@/data/locations';
import type { Letter } from '@/lib/types';
import { useIslandStore } from '@/store/useIslandStore';

interface FinaleLetterModalProps {
  letters?: Letter[];
  finalMessage?: string | null;
  birthdayMessage?: string | null;
}

interface EnvelopeItem {
  id: string;
  label: string;
  title: string;
  paragraphs: string[];
  signature: string;
}

export function FinaleLetterModal({
  letters = [],
  finalMessage,
  birthdayMessage,
}: FinaleLetterModalProps) {
  const phase = useIslandStore((s) => s.phase);
  const setPhase = useIslandStore((s) => s.setPhase);
  const resetProgress = useIslandStore((s) => s.resetProgress);

  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [readIds, setReadIds] = useState<Record<string, boolean>>({});

  const envelopes = useMemo<EnvelopeItem[]>(() => {
    const list: EnvelopeItem[] = [];

    // Main birthday envelope (from site_settings.final_message or built-in fallback)
    const mainBody = finalMessage?.trim()
      ? finalMessage.trim().split(/\n+/)
      : FINALE_FALLBACK_LETTER.body;
    list.push({
      id: 'main-birthday-letter',
      label: FINALE_FALLBACK_LETTER.subtitle,
      title: FINALE_FALLBACK_LETTER.title,
      paragraphs: mainBody,
      signature: FINALE_FALLBACK_LETTER.signature,
    });

    // Every Published letter authored in /admin CMS appears as an envelope inside the Kotak Surat
    for (const letter of letters) {
      list.push({
        id: letter.id,
        label: letter.unlock_label?.trim() || 'Surat dari Alex',
        title: letter.title,
        paragraphs: letter.body.trim().split(/\n+/),
        signature: 'Untuk Nona, dengan penuh kasih, Alex',
      });
    }

    return list;
  }, [letters, finalMessage]);

  useEffect(() => {
    if (phase !== 'FINALE_LETTER') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (openIndex !== null) setOpenIndex(null);
        else setPhase('EXPLORING');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, openIndex, setPhase]);

  if (phase !== 'FINALE_LETTER') return null;

  const activeEnvelope = openIndex !== null ? envelopes[openIndex] ?? null : null;

  const handleOpenEnvelope = (idx: number) => {
    const env = envelopes[idx];
    if (!env) return;
    setOpenIndex(idx);
    setReadIds((prev) => ({ ...prev, [env.id]: true }));
  };

  const readCount = Object.keys(readIds).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1A18]/80 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Kotak Surat Ulang Tahun Untuk Nona"
      onClick={(e) => {
        if (e.target === e.currentTarget) setPhase('EXPLORING');
      }}
    >
      <div className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#CFC3B0] bg-[#F5F0E8] text-[#1C1A18] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#DFD5C5] px-5 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#9E5233]">
              {activeEnvelope
                ? activeEnvelope.label
                : `Kotak Surat · ${envelopes.length} Amplop untuk Nona`}
            </p>
            <h2 className="mt-1 font-serif text-xl font-semibold sm:text-3xl">
              {activeEnvelope ? activeEnvelope.title : 'Kotak Surat Setelah Tiup Lilin'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setPhase('EXPLORING')}
            aria-label="Tutup Kotak Surat"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-[#CFC3B0] bg-white hover:border-[#C96F4B]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body: Envelope Box Grid OR Opened Letter Sheet */}
        {activeEnvelope ? (
          <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
            <button
              type="button"
              onClick={() => setOpenIndex(null)}
              className="mb-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#CFC3B0] bg-white px-3.5 text-xs font-semibold text-[#1C1A18] hover:border-[#C96F4B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Kembali ke Kotak Surat
            </button>

            <article className="space-y-4 rounded-2xl border border-[#DFD5C5] bg-white p-5 text-sm leading-relaxed text-[#38312B] shadow-sm sm:p-7 sm:text-base">
              {openIndex === 0 && birthdayMessage?.trim() && (
                <p className="rounded-xl border border-[#E5D8C5] bg-[#FAF6EE] p-4 font-serif italic text-[#8A4429]">
                  &ldquo;{birthdayMessage.trim()}&rdquo;
                </p>
              )}
              {activeEnvelope.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
              <div className="flex items-center gap-2 pt-3 font-serif text-base font-semibold text-[#9E5233]">
                <Heart className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>{activeEnvelope.signature}</span>
              </div>
            </article>

            {envelopes.length > 1 && openIndex !== null && (
              <div className="mt-4 flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={openIndex === 0}
                  onClick={() => handleOpenEnvelope(openIndex - 1)}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[#CFC3B0] bg-white px-4 text-xs font-semibold text-[#1C1A18] disabled:opacity-40 hover:border-[#C96F4B]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Surat Sebelumnya
                </button>
                <span className="text-xs font-medium text-[#574F47]">
                  {openIndex + 1} / {envelopes.length}
                </span>
                <button
                  type="button"
                  disabled={openIndex >= envelopes.length - 1}
                  onClick={() => handleOpenEnvelope(openIndex + 1)}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[#CFC3B0] bg-white px-4 text-xs font-semibold text-[#1C1A18] disabled:opacity-40 hover:border-[#C96F4B]"
                >
                  Surat Berikutnya
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
            <div className="mb-4 rounded-2xl border border-[#DFD5C5] bg-[#EFE8DC] px-4 py-3 text-sm text-[#4A433B]">
              Lilin di Puncak Gunung Batur sudah ditiup. Di dalam kotak ini tersimpan{' '}
              <strong className="text-[#1C1A18]">{envelopes.length} surat</strong> yang ditulis khusus untukmu, Nona. Ketuk amplop mana saja untuk membacanya ({readCount}/{envelopes.length} dibuka).
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {envelopes.map((env, idx) => {
                const isRead = Boolean(readIds[env.id]);
                return (
                  <button
                    key={env.id}
                    type="button"
                    onClick={() => handleOpenEnvelope(idx)}
                    className={`group flex flex-col items-start rounded-2xl border-2 p-4 text-left transition hover:-translate-y-0.5 ${
                      isRead
                        ? 'border-[#2F6E4E]/50 bg-white'
                        : 'border-[#C96F4B]/60 bg-white shadow-sm hover:border-[#C96F4B]'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                          isRead
                            ? 'bg-[#E8F4EE] text-[#2F6E4E]'
                            : 'bg-[#F8EAE2] text-[#9E5233]'
                        }`}
                      >
                        {isRead ? (
                          <MailOpen className="h-5 w-5" aria-hidden="true" />
                        ) : (
                          <Mail className="h-5 w-5" aria-hidden="true" />
                        )}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          isRead
                            ? 'bg-[#E8F4EE] text-[#2F6E4E]'
                            : 'bg-[#F5E7DD] text-[#9E5233]'
                        }`}
                      >
                        {isRead && <Check className="h-3 w-3" aria-hidden="true" />}
                        {isRead ? 'Sudah Dibaca' : 'Buka Amplop'}
                      </span>
                    </div>
                    <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-[#6B5F54]">
                      {env.label}
                    </p>
                    <h3 className="mt-0.5 font-serif text-lg font-semibold text-[#1C1A18] group-hover:text-[#9E5233]">
                      {env.title}
                    </h3>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DFD5C5] bg-[#EFE8DC] px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => {
              resetProgress();
              setOpenIndex(null);
              setPhase('EXPLORING');
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#CFC3B0] bg-white px-4 text-xs font-semibold text-[#1C1A18] hover:border-[#C96F4B]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Ulangi Perjalanan
          </button>
          <button
            type="button"
            onClick={() => setPhase('EXPLORING')}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#C96F4B] px-5 text-xs font-semibold text-white hover:bg-[#A55333]"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            Kembali Keliling Pulau
          </button>
        </div>
      </div>
    </div>
  );
}

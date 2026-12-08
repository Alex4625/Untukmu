'use client';

import { Compass } from 'lucide-react';
import { unlockAudioContext } from '@/lib/sfx';
import { useIslandStore } from '@/store/useIslandStore';

interface TitleOverlayProps {
  onStartMusic?: () => void;
}

export function TitleOverlay({ onStartMusic }: TitleOverlayProps) {
  const phase = useIslandStore((s) => s.phase);
  const unlockedIds = useIslandStore((s) => s.unlockedIds);
  const setPhase = useIslandStore((s) => s.setPhase);

  if (phase !== 'TITLE') return null;

  const hasProgress = unlockedIds.length > 0;

  const handleStart = () => {
    unlockAudioContext();
    onStartMusic?.();
    setPhase('EXPLORING');
  };

  return (
    <div className="fixed inset-0 z-30 flex flex-col items-center justify-center bg-[#1C1A18]/50 p-5 text-center backdrop-blur-[2px]">
      <div className="w-full max-w-md rounded-2xl border border-[#CFC3B0] bg-[#F5F0E8] px-6 py-8 text-[#1C1A18] shadow-2xl">
        <p className="text-xs font-semibold text-[#9E5233]">
          10 Desember 2026 · Pulau Bali 3D
        </p>
        <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
          Untuk Nona, Sayangkuu
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#4A433B]">
          Selamat ulang tahun, Dominika. Aku merangkum 12 tempat nyata kita dari Sanur, Denpasar, Bedugul, Gunung Batur, sampai Gilimanuk dalam satu peta Pulau Bali 3D yang bisa kita jelajahi sambil boncengan motor.
        </p>

        <button
          type="button"
          onClick={handleStart}
          className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#C96F4B] px-6 text-sm font-semibold text-white shadow-md transition hover:bg-[#A55333]"
        >
          <Compass className="h-4 w-4" aria-hidden="true" />
          {hasProgress
            ? `Lanjutkan Jelajah (${unlockedIds.length}/12 Zona)`
            : 'Mulai Keliling Pulau Bali'}
        </button>

        <p className="mt-4 text-xs text-[#574F47]">
          Geser layar untuk putar kamera, scroll atau pinch untuk zoom, atau buka Peta Bali untuk meluncur langsung.
        </p>
      </div>
    </div>
  );
}

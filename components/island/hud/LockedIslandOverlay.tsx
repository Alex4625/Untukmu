'use client';

import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';

interface LockedIslandOverlayProps {
  unlockIso: string;
}

interface TimeParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getRemaining(unlockIso: string): TimeParts {
  const diff = Math.max(0, new Date(unlockIso).getTime() - Date.now());
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds };
}

export function LockedIslandOverlay({ unlockIso }: LockedIslandOverlayProps) {
  const [time, setTime] = useState<TimeParts>(() => getRemaining(unlockIso));

  useEffect(() => {
    const id = window.setInterval(() => {
      const next = getRemaining(unlockIso);
      setTime(next);
      if (next.days === 0 && next.hours === 0 && next.minutes === 0 && next.seconds === 0) {
        window.location.reload();
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [unlockIso]);

  const pad = (v: number) => String(v).padStart(2, '0');

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-center p-5 text-center">
      <div className="pointer-events-auto w-full max-w-md rounded-2xl border border-[#F5F0E8]/20 bg-[#1C1A18]/88 px-6 py-8 text-[#F5F0E8] shadow-2xl backdrop-blur-md">
        <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[#F2C567]/40 bg-[#C96F4B]/20 text-[#F2C567]">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="text-xs font-semibold text-[#E6C596]">
          Pulau Bali Kenangan · Untuk Nona
        </p>
        <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-[#F5F0E8]">
          Sebentar Lagi Terbuka
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#D8CEBE]">
          Seluruh sudut Bali yang pernah kita lewati bersama sedang menunggu harimu tiba pada 10 Desember 2026, pukul 00:00 WITA.
        </p>

        <div className="mt-6 grid grid-cols-4 gap-2">
          {[
            { label: 'Hari', val: pad(time.days) },
            { label: 'Jam', val: pad(time.hours) },
            { label: 'Menit', val: pad(time.minutes) },
            { label: 'Detik', val: pad(time.seconds) },
          ].map((unit) => (
            <div
              key={unit.label}
              className="rounded-xl border border-white/15 bg-white/10 px-2 py-3"
            >
              <div className="font-mono text-2xl font-bold text-[#F5F0E8]">{unit.val}</div>
              <div className="mt-0.5 text-[11px] text-[#D8CEBE]">{unit.label}</div>
            </div>
          ))}
        </div>

        <p className="mt-5 text-xs text-[#D8CEBE]">
          Sampai jumpa di Kos Hang Tuah, Tegal Sari, Katedral, hingga Puncak Gunung Batur, Sayangkuu.
        </p>
      </div>
    </div>
  );
}

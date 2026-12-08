'use client';

import dynamic from 'next/dynamic';
import type { IslandExperienceProps } from './IslandExperience';

const IslandExperience = dynamic(
  () => import('./IslandExperience').then((m) => m.IslandExperience),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[100dvh] w-screen flex-col items-center justify-center bg-[#F5F0E8] p-6 text-center text-[#1C1A18]">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9E5233]">
          Memuat Pulau Mini-Bali 3D
        </p>
        <p className="mt-2 font-serif text-2xl font-semibold">Untuk Nona, Sayangkuu</p>
      </div>
    ),
  }
);

export function IslandExperienceLoader(props: IslandExperienceProps) {
  return <IslandExperience {...props} />;
}

'use client';

import { useEffect } from 'react';
import { Check, Compass, Mountain, Navigation, X } from 'lucide-react';
import { LOCATIONS } from '@/data/locations';
import { BALI_SVG_PATH, worldToMapPercent } from '@/lib/baliGeography';
import { SUMMIT_POS } from '@/lib/islandTerrain';
import { useIslandStore } from '@/store/useIslandStore';

interface MinimapModalProps {
  playerPos: { x: number; z: number };
}

export function MinimapModal({ playerPos }: MinimapModalProps) {
  const minimapOpen = useIslandStore((s) => s.minimapOpen);
  const unlockedIds = useIslandStore((s) => s.unlockedIds);
  const setMinimapOpen = useIslandStore((s) => s.setMinimapOpen);
  const requestTeleport = useIslandStore((s) => s.requestTeleport);
  const openMemory = useIslandStore((s) => s.openMemory);
  const setPhase = useIslandStore((s) => s.setPhase);
  const pushToast = useIslandStore((s) => s.pushToast);

  useEffect(() => {
    if (!minimapOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMinimapOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [minimapOpen, setMinimapOpen]);

  if (!minimapOpen) return null;

  const unlockedSet = new Set(unlockedIds);
  const playerPct = worldToMapPercent(playerPos.x, playerPos.z);

  const teleportToZone = (loc: (typeof LOCATIONS)[number]) => {
    requestTeleport(loc.x, loc.z + 3.2);
    pushToast({
      kind: 'info',
      title: `Meluncur ke ${loc.shortTitle}`,
      detail: `${loc.areaLabel} (${loc.gpsLabel})`,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1A18]/80 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Peta Pulau Bali dan Fast-Travel"
      onClick={(e) => {
        if (e.target === e.currentTarget) setMinimapOpen(false);
      }}
    >
      <div className="flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#CFC3B0] bg-[#F5F0E8] text-[#1C1A18] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#DFD5C5] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Compass className="h-5 w-5 text-[#C96F4B]" aria-hidden="true" />
            <div>
              <h2 className="font-serif text-lg font-semibold sm:text-xl">
                Peta Pulau Bali · 12 Lokasi Kenangan
              </h2>
              <p className="text-xs text-[#574F47]">
                {unlockedIds.length} dari 12 zona dikunjungi · Skala proyeksi ~145 km Barat ke Timur
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMinimapOpen(false)}
            aria-label="Tutup peta"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#CFC3B0] bg-white hover:border-[#C96F4B]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid flex-1 gap-4 overflow-y-auto p-4 lg:grid-cols-[1.25fr_1fr] sm:p-6">
          {/* True Bali Coastline SVG Map */}
          <div className="relative aspect-[22/15] w-full overflow-hidden rounded-xl border border-[#CFC3B0] bg-[#488EA8]">
            <svg
              viewBox="0 0 220 150"
              className="h-full w-full"
              role="img"
              aria-label="Siluet geografis Pulau Bali"
            >
              {/* Bali landmass with sandy coastline stroke */}
              <path
                d={BALI_SVG_PATH}
                fill="#6E9757"
                stroke="#E8D3AD"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              {/* Mountain highland contours (Bedugul, Gunung Batur, Gunung Agung) */}
              <ellipse cx="104" cy="41" rx="18" ry="12" fill="#517C4C" opacity="0.7" />
              <circle cx="156" cy="33" r="14" fill="#6D655B" opacity="0.65" />
              <circle cx="178" cy="45" r="11" fill="#5C554D" opacity="0.55" />
            </svg>

            {/* Compass Directions */}
            <span className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 rounded bg-[#1C1A18]/85 px-2 py-0.5 text-[10px] font-semibold text-[#F5F0E8]">
              Utara · Laut Bali
            </span>
            <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded bg-[#1C1A18]/85 px-2 py-0.5 text-[10px] font-semibold text-[#F5F0E8]">
              Selatan · Samudra Hindia
            </span>
            <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 rounded bg-[#1C1A18]/85 px-1.5 py-0.5 text-[10px] font-semibold text-[#F5F0E8]">
              B
            </span>
            <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded bg-[#1C1A18]/85 px-1.5 py-0.5 text-[10px] font-semibold text-[#F5F0E8]">
              T
            </span>

            {/* Scale Bar */}
            <div className="pointer-events-none absolute bottom-2 left-2 rounded bg-[#1C1A18]/85 px-2 py-1 text-[10px] font-medium text-[#F5F0E8]">
              0 - 25 km
            </div>

            {/* 12 Location Pins */}
            {LOCATIONS.map((loc) => {
              const visited = unlockedSet.has(loc.id);
              const pct = worldToMapPercent(loc.x, loc.z);
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => teleportToZone(loc)}
                  style={{ left: `${pct.left}%`, top: `${pct.top}%` }}
                  title={`${loc.roman}. ${loc.title} (${loc.gpsLabel})`}
                  className={`absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 text-[10px] font-bold shadow transition hover:scale-110 ${
                    visited
                      ? 'border-white bg-[#2F6E4E] text-white'
                      : 'border-white bg-[#C96F4B] text-white'
                  }`}
                >
                  {visited ? <Check className="h-3 w-3" aria-hidden="true" /> : loc.id}
                </button>
              );
            })}

            {/* Live Player Position Dot */}
            <div
              style={{ left: `${playerPct.left}%`, top: `${playerPct.top}%` }}
              title="Posisi Kalian Sekarang"
              className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#1C1A18] bg-[#FFE066] shadow"
            />
          </div>

          {/* Location List & Fast Travel */}
          <div className="flex flex-col gap-2">
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#574F47]">
                Daftar 12 Lokasi Nyata di Bali
              </span>
              <button
                type="button"
                onClick={() => {
                  requestTeleport(SUMMIT_POS.x, SUMMIT_POS.z + 3.6);
                  setPhase('FINALE_CAKE');
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#C96F4B] px-3 text-xs font-semibold text-white hover:bg-[#A55333]"
              >
                <Mountain className="h-3.5 w-3.5" aria-hidden="true" />
                Puncak Finale Batur
              </button>
            </div>

            <div className="flex max-h-[390px] flex-col gap-1.5 overflow-y-auto pr-1">
              {LOCATIONS.map((loc) => {
                const visited = unlockedSet.has(loc.id);
                return (
                  <div
                    key={loc.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#DFD5C5] bg-white px-3 py-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold text-white ${
                            visited ? 'bg-[#2F6E4E]' : 'bg-[#C96F4B]'
                          }`}
                        >
                          {loc.id}
                        </span>
                        <span className="truncate text-sm font-semibold text-[#1C1A18]">
                          {loc.shortTitle}
                        </span>
                      </div>
                      <p className="truncate text-[11px] text-[#574F47]">
                        {loc.areaLabel} · {loc.gpsLabel}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {visited && (
                        <button
                          type="button"
                          onClick={() => openMemory(loc.id)}
                          className="min-h-[36px] rounded-lg border border-[#CFC3B0] bg-[#F5F0E8] px-2.5 text-xs font-semibold text-[#1C1A18] hover:border-[#C96F4B]"
                        >
                          Kolase
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => teleportToZone(loc)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[#1C1A18] px-2.5 text-xs font-semibold text-[#F5F0E8] hover:bg-[#342F2B]"
                      >
                        <Navigation className="h-3 w-3" aria-hidden="true" />
                        Ke Sini
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

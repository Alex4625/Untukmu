'use client';

import { useEffect, useState, type MutableRefObject } from 'react';
import {
  Bike,
  BookHeart,
  Flame,
  Footprints,
  Map as MapIcon,
  Mountain,
  Navigation,
  RotateCcw,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { LOCATIONS } from '@/data/locations';
import { computeCompassHeadingDeg } from '@/lib/cameraControls';
import { findCompassTarget, SUMMIT_POS } from '@/lib/islandTerrain';
import { useIslandStore } from '@/store/useIslandStore';

interface GameHudProps {
  joystickRef: MutableRefObject<{ x: number; y: number }>;
  playerPosRef: MutableRefObject<{ x: number; z: number }>;
  cameraYawRef: MutableRefObject<number>;
  onBlowCandle?: () => void;
  isPreview?: boolean;
}

export function GameHud({
  joystickRef,
  playerPosRef,
  cameraYawRef,
  onBlowCandle,
  isPreview = false,
}: GameHudProps) {
  const phase = useIslandStore((s) => s.phase);
  const unlockedIds = useIslandStore((s) => s.unlockedIds);
  const nearbyUnlockedId = useIslandStore((s) => s.nearbyUnlockedId);
  const sfxMuted = useIslandStore((s) => s.sfxMuted);
  const transportMode = useIslandStore((s) => s.transportMode);
  const toggleSfxMuted = useIslandStore((s) => s.toggleSfxMuted);
  const toggleTransportMode = useIslandStore((s) => s.toggleTransportMode);
  const setMinimapOpen = useIslandStore((s) => s.setMinimapOpen);
  const setActiveCmsModal = useIslandStore((s) => s.setActiveCmsModal);
  const openMemory = useIslandStore((s) => s.openMemory);
  const requestTeleport = useIslandStore((s) => s.requestTeleport);
  const setPhase = useIslandStore((s) => s.setPhase);
  const adjustCameraZoom = useIslandStore((s) => s.adjustCameraZoom);
  const requestCameraReset = useIslandStore((s) => s.requestCameraReset);
  const pushToast = useIslandStore((s) => s.pushToast);

  const [compassLabel, setCompassLabel] = useState('I. Kos Jl. Hang Tuah, Sanur');
  const [compassKm, setCompassKm] = useState('0.3 km');
  const [compassDeg, setCompassDeg] = useState(0);
  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0 });
  const [joyActive, setJoyActive] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      const target = findCompassTarget(playerPosRef.current, useIslandStore.getState().unlockedIds);
      setCompassLabel(target.label);
      const km = target.distance * 0.55;
      setCompassKm(km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`);
      setCompassDeg(
        Math.round(
          computeCompassHeadingDeg(playerPosRef.current, target, cameraYawRef.current)
        )
      );
    }, 120);
    return () => window.clearInterval(id);
  }, [playerPosRef, cameraYawRef]);

  if (phase === 'TITLE' || phase === 'VIEWING_MEMORY' || phase === 'FINALE_LETTER') {
    return null;
  }

  const nearbyLocation = LOCATIONS.find((l) => l.id === nearbyUnlockedId) ?? null;

  const updateJoystick = (clientX: number, clientY: number, rect: DOMRect) => {
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.38;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clampedDist = Math.min(dist, maxR);
    const nx = dist > 0 ? (dx / dist) * (clampedDist / maxR) : 0;
    const ny = dist > 0 ? (dy / dist) * (clampedDist / maxR) : 0;
    joystickRef.current = { x: nx, y: ny };
    setJoyKnob({ x: nx * 30, y: ny * 30 });
  };

  const handleToggleTransport = () => {
    const next = transportMode === 'scooter' ? 'walk' : 'scooter';
    toggleTransportMode();
    pushToast({
      kind: 'info',
      title: next === 'scooter' ? 'Mode Boncengan Motor aktif' : 'Mode Jalan Kaki aktif',
      detail:
        next === 'scooter'
          ? 'Cepat menjelajah rute lintas Bali.'
          : 'Santai menikmati detail bangunan berdua.',
    });
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:p-5">
      {/* Top Toolbar (solid matte paper, restrained rounded-xl hierarchy) */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-[#CFC3B0] bg-[#F5F0E8] px-3 py-2 text-[#1C1A18] shadow-md">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1C1A18] text-[#F2C567]"
            title="Arah kompas relatif pandangan kamera"
          >
            <Navigation
              className="h-4 w-4 transition-transform duration-150"
              style={{ transform: `rotate(${compassDeg}deg)` }}
              aria-hidden="true"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-bold text-[#9E5233]">
              <span>{unlockedIds.length}/12 Zona Bali</span>
              {isPreview && (
                <span className="rounded bg-[#1C1A18] px-1.5 py-0.5 text-[10px] font-semibold text-[#F5F0E8]">
                  Preview
                </span>
              )}
            </div>
            <p className="max-w-[175px] truncate text-xs font-semibold text-[#1C1A18] sm:max-w-[270px]">
              {compassLabel} · {compassKm}
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={handleToggleTransport}
            aria-label="Ganti mode boncengan motor atau jalan kaki"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#CFC3B0] bg-[#F5F0E8] px-3.5 text-xs font-semibold text-[#1C1A18] shadow-md hover:border-[#C96F4B]"
          >
            {transportMode === 'scooter' ? (
              <>
                <Bike className="h-4 w-4 text-[#C96F4B]" aria-hidden="true" />
                <span>Boncengan</span>
              </>
            ) : (
              <>
                <Footprints className="h-4 w-4 text-[#C96F4B]" aria-hidden="true" />
                <span>Jalan Kaki</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMinimapOpen(true)}
            aria-label="Buka Peta Pulau Bali"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#1C1A18] px-3.5 text-xs font-semibold text-[#F5F0E8] shadow-md hover:bg-[#342F2B]"
          >
            <MapIcon className="h-4 w-4 text-[#F2C567]" aria-hidden="true" />
            <span>Peta Bali</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveCmsModal('letters')}
            aria-label="Buka Surat, Quiz, dan Rencana"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#CFC3B0] bg-[#F5F0E8] px-3.5 text-xs font-semibold text-[#1C1A18] shadow-md hover:border-[#C96F4B]"
          >
            <BookHeart className="h-4 w-4 text-[#C96F4B]" aria-hidden="true" />
            <span className="hidden md:inline">Surat &amp; Quiz</span>
          </button>

          <button
            type="button"
            onClick={toggleSfxMuted}
            aria-label={sfxMuted ? 'Nyalakan efek suara' : 'Bisukan efek suara'}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#CFC3B0] bg-[#F5F0E8] text-[#1C1A18] shadow-md hover:border-[#C96F4B]"
          >
            {sfxMuted ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Bottom Area */}
      <div className="flex items-end justify-between gap-3">
        {/* Matte Touch Joystick */}
        <div
          className="pointer-events-auto relative flex h-24 w-24 touch-none items-center justify-center rounded-full border-2 border-[#F5F0E8]/85 bg-[#1C1A18]/55 sm:h-28 sm:w-28"
          aria-label="Joystick navigasi pulau"
          onPointerDown={(e) => {
            e.stopPropagation();
            e.currentTarget.setPointerCapture(e.pointerId);
            setJoyActive(true);
            updateJoystick(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
          }}
          onPointerMove={(e) => {
            if (!joyActive) return;
            e.stopPropagation();
            updateJoystick(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
          }}
          onPointerUp={(e) => {
            e.stopPropagation();
            setJoyActive(false);
            joystickRef.current = { x: 0, y: 0 };
            setJoyKnob({ x: 0, y: 0 });
          }}
          onPointerCancel={(e) => {
            e.stopPropagation();
            setJoyActive(false);
            joystickRef.current = { x: 0, y: 0 };
            setJoyKnob({ x: 0, y: 0 });
          }}
        >
          <div
            style={{ transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)` }}
            className="h-10 w-10 rounded-full border-2 border-[#F5F0E8] bg-[#C96F4B] shadow-md"
          />
        </div>

        {/* Right Stack */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          {phase === 'FINALE_CAKE' && (
            <div className="flex flex-col items-end gap-2 rounded-xl border-2 border-[#F2C567] bg-[#1C1A18] px-4 py-3 text-right text-xs text-[#F5F0E8] shadow-xl">
              <p className="font-semibold text-[#F2C567]">Puncak Gunung Batur 1717 mdpl</p>
              <p className="max-w-[230px] text-[#E5DDD0]">
                Tiup lilin kue ulang tahun untuk membuka Kotak Surat spesial dari Alex.
              </p>
              <button
                type="button"
                onClick={() => onBlowCandle?.()}
                className="mt-1 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#C96F4B] px-5 text-xs font-semibold text-white hover:bg-[#A55333]"
              >
                <Flame className="h-4 w-4 text-[#FFE082]" aria-hidden="true" />
                Tiup Lilin Sekarang
              </button>
            </div>
          )}

          {phase === 'EXPLORING' && nearbyLocation && (
            <button
              type="button"
              onClick={() => openMemory(nearbyLocation.id)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#C96F4B] px-5 text-xs font-semibold text-white shadow-lg hover:bg-[#A55333]"
            >
              Buka Kolase: {nearbyLocation.shortTitle}
            </button>
          )}

          {phase === 'EXPLORING' && unlockedIds.length >= 12 && (
            <button
              type="button"
              onClick={() => {
                requestTeleport(SUMMIT_POS.x, SUMMIT_POS.z + 3.6);
                setPhase('FINALE_CAKE');
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#1C1A18] px-4 text-xs font-semibold text-[#F2C567] shadow-lg hover:bg-[#342F2B]"
            >
              <Mountain className="h-4 w-4" aria-hidden="true" />
              Ke Puncak Kue Ulang Tahun
            </button>
          )}

          {phase === 'EXPLORING' && (
            <div className="flex items-center gap-1.5" role="group" aria-label="Kontrol kamera dan zoom">
              <button
                type="button"
                onClick={() => adjustCameraZoom(-0.25)}
                aria-label="Perbesar tampilan pulau (Zoom In)"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#CFC3B0] bg-[#F5F0E8] text-[#1C1A18] shadow-md hover:border-[#C96F4B]"
              >
                <ZoomIn className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => adjustCameraZoom(0.25)}
                aria-label="Perkecil tampilan pulau (Zoom Out)"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#CFC3B0] bg-[#F5F0E8] text-[#1C1A18] shadow-md hover:border-[#C96F4B]"
              >
                <ZoomOut className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  requestCameraReset();
                  pushToast({
                    kind: 'info',
                    title: 'Arah kamera & kompas direset ke Utara',
                  });
                }}
                aria-label="Reset sudut kamera dan kompas"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#CFC3B0] bg-[#F5F0E8] text-[#1C1A18] shadow-md hover:border-[#C96F4B]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

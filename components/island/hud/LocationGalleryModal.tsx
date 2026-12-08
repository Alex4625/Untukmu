'use client';

import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Film,
  Images,
  LayoutGrid,
  MapPin,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { LOCATIONS } from '@/data/locations';
import { useIslandStore } from '@/store/useIslandStore';

const ZOOM_STEPS = [1, 1.5, 2] as const;

export function LocationGalleryModal() {
  const phase = useIslandStore((s) => s.phase);
  const activeMemoryId = useIslandStore((s) => s.activeMemoryId);
  const openMemory = useIslandStore((s) => s.openMemory);
  const closeMemory = useIslandStore((s) => s.closeMemory);

  const [viewMode, setViewMode] = useState<'collage' | 'gallery'>('collage');
  const [mediaIdx, setMediaIdx] = useState(0);
  const [zoomStep, setZoomStep] = useState(0);

  const location = LOCATIONS.find((l) => l.id === activeMemoryId) ?? null;

  useEffect(() => {
    setViewMode('collage');
    setMediaIdx(0);
    setZoomStep(0);
  }, [activeMemoryId]);

  useEffect(() => {
    if (phase !== 'VIEWING_MEMORY' || !location) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeMemory();
      } else if (viewMode === 'gallery' && e.key === 'ArrowRight') {
        setMediaIdx((i) => Math.min(location.media.length - 1, i + 1));
        setZoomStep(0);
      } else if (viewMode === 'gallery' && e.key === 'ArrowLeft') {
        setMediaIdx((i) => Math.max(0, i - 1));
        setZoomStep(0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, location, viewMode, closeMemory]);

  if (phase !== 'VIEWING_MEMORY' || !location) return null;

  const currentItem = location.media[mediaIdx] ?? location.media[0];
  const videoIndex = location.media.findIndex((m) => m.kind === 'video');
  const zoomScale = ZOOM_STEPS[zoomStep];
  const prevLoc = LOCATIONS.find((l) => l.id === location.id - 1) ?? null;
  const nextLoc = LOCATIONS.find((l) => l.id === location.id + 1) ?? null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1A18]/80 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={location.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeMemory();
      }}
    >
      <div className="flex max-h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#DFD5C5] bg-[#F5F0E8] text-[#1C1A18] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E2D8C8] px-4 py-3 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9E5233]">
              <span>Zona {location.roman}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {location.areaLabel}
              </span>
              <span>·</span>
              <span>{location.dateRange}</span>
            </div>
            <h2 className="mt-0.5 font-serif text-lg font-semibold text-[#1C1A18] sm:text-2xl">
              {location.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeMemory}
            aria-label="Tutup galeri lokasi"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-[#CFC3B0] bg-white text-[#1C1A18] transition hover:border-[#C96F4B] hover:text-[#A55333]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-full border border-[#CFC3B0] bg-[#EFE8DC] p-1" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'collage'}
                onClick={() => {
                  setViewMode('collage');
                  setZoomStep(0);
                }}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition ${
                  viewMode === 'collage'
                    ? 'bg-[#1C1A18] text-[#F5F0E8]'
                    : 'text-[#1C1A18] hover:text-[#9E5233]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                Kolase Estetik
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'gallery'}
                onClick={() => {
                  setViewMode('gallery');
                  setZoomStep(0);
                }}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition ${
                  viewMode === 'gallery'
                    ? 'bg-[#1C1A18] text-[#F5F0E8]'
                    : 'text-[#1C1A18] hover:text-[#9E5233]'
                }`}
              >
                <Images className="h-3.5 w-3.5" aria-hidden="true" />
                Foto &amp; Video ({location.media.length})
              </button>
            </div>

            {viewMode === 'collage' && videoIndex >= 0 && (
              <button
                type="button"
                onClick={() => {
                  setViewMode('gallery');
                  setMediaIdx(videoIndex);
                  setZoomStep(0);
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#C96F4B] px-4 text-xs font-semibold text-white hover:bg-[#A55333]"
              >
                <Film className="h-3.5 w-3.5" aria-hidden="true" />
                Putar Video Momen
              </button>
            )}
          </div>

          <p className="mb-4 text-sm leading-relaxed text-[#4A433B]">{location.story}</p>

          {viewMode === 'collage' ? (
            <div className="overflow-hidden rounded-xl border border-[#CFC3B0] bg-[#F5F0E8] shadow-sm">
              <div className="relative flex max-h-[54vh] w-full items-center justify-center overflow-auto bg-[#EFE8DC]">
                <img
                  src={location.collageSrc}
                  alt={`Kolase kenangan ${location.title}`}
                  width={1440}
                  height={900}
                  style={{
                    transform: `scale(${zoomScale})`,
                    transformOrigin: 'center center',
                  }}
                  className="max-h-[54vh] w-full object-contain transition-transform duration-200"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#1C1A18] px-4 py-2.5 text-xs text-[#F5F0E8]">
                <span>Kolase editorial zona {location.roman} · {location.shortTitle}</span>
                <button
                  type="button"
                  onClick={() => setZoomStep((z) => (z + 1) % ZOOM_STEPS.length)}
                  aria-label="Perbesar atau perkecil kolase"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-white/15 px-3 font-semibold text-[#F5F0E8] hover:bg-white/25"
                >
                  {zoomStep === ZOOM_STEPS.length - 1 ? (
                    <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {Math.round(zoomScale * 100)}%
                </button>
              </div>
            </div>
          ) : (
            <>
              {currentItem && (
                <div className="relative overflow-hidden rounded-xl border border-[#DFD5C5] bg-[#1C1A18]">
                  <div className="relative flex min-h-[260px] max-h-[52vh] w-full items-center justify-center overflow-auto bg-[#161412]">
                    {currentItem.kind === 'video' ? (
                      <video
                        key={currentItem.src}
                        src={currentItem.src}
                        poster={currentItem.thumbSrc}
                        controls
                        playsInline
                        preload="metadata"
                        className="max-h-[52vh] w-full object-contain"
                      />
                    ) : (
                      <img
                        src={currentItem.src}
                        alt={currentItem.caption}
                        width={currentItem.width}
                        height={currentItem.height}
                        style={{
                          transform: `scale(${zoomScale})`,
                          transformOrigin: 'center center',
                        }}
                        className="max-h-[52vh] w-auto object-contain transition-transform duration-200"
                      />
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[#25221F] px-4 py-2.5 text-xs text-[#F5F0E8]">
                    <div className="min-w-0 flex-1">
                      <span className="font-semibold text-[#F2C567]">{currentItem.dateLabel}</span>
                      <span className="mx-1.5 text-[#C9BEB0]">·</span>
                      <span>{currentItem.caption}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {currentItem.kind === 'photo' && (
                        <button
                          type="button"
                          onClick={() => setZoomStep((z) => (z + 1) % ZOOM_STEPS.length)}
                          aria-label="Perbesar atau perkecil foto"
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-white/15 px-3 font-medium text-[#F5F0E8] hover:bg-white/25"
                        >
                          {zoomStep === ZOOM_STEPS.length - 1 ? (
                            <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {Math.round(zoomScale * 100)}%
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={mediaIdx === 0}
                        onClick={() => {
                          setMediaIdx((i) => Math.max(0, i - 1));
                          setZoomStep(0);
                        }}
                        aria-label="Media sebelumnya"
                        className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full bg-white/15 text-white disabled:opacity-35 hover:bg-white/25"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span className="px-1 font-mono text-[11px] text-[#E5DDD0]">
                        {mediaIdx + 1}/{location.media.length}
                      </span>
                      <button
                        type="button"
                        disabled={mediaIdx >= location.media.length - 1}
                        onClick={() => {
                          setMediaIdx((i) => Math.min(location.media.length - 1, i + 1));
                          setZoomStep(0);
                        }}
                        aria-label="Media berikutnya"
                        className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full bg-white/15 text-white disabled:opacity-35 hover:bg-white/25"
                      >
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {location.media.length > 1 && (
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                  {location.media.map((item, idx) => {
                    const active = idx === mediaIdx;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => {
                          setMediaIdx(idx);
                          setZoomStep(0);
                        }}
                        className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                          active
                            ? 'border-[#C96F4B] ring-2 ring-[#C96F4B]/30'
                            : 'border-[#DFD5C5] opacity-85 hover:opacity-100'
                        }`}
                        aria-label={`Lihat ${item.kind === 'video' ? 'video' : 'foto'} ${idx + 1}`}
                      >
                        <img
                          src={item.thumbSrc}
                          alt={item.caption}
                          width={64}
                          height={64}
                          className="h-full w-full object-cover"
                        />
                        {item.kind === 'video' && (
                          <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded bg-[#C96F4B] text-white">
                            <Film className="h-3 w-3" aria-hidden="true" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2D8C8] bg-[#EFE8DC] px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            {prevLoc && (
              <button
                type="button"
                onClick={() => openMemory(prevLoc.id)}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[#CFC3B0] bg-white px-3.5 text-xs font-semibold text-[#1C1A18] hover:border-[#C96F4B]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                {prevLoc.shortTitle}
              </button>
            )}
            {nextLoc && (
              <button
                type="button"
                onClick={() => openMemory(nextLoc.id)}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[#CFC3B0] bg-white px-3.5 text-xs font-semibold text-[#1C1A18] hover:border-[#C96F4B]"
              >
                {nextLoc.shortTitle}
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={closeMemory}
            className="min-h-[44px] rounded-full bg-[#1C1A18] px-5 text-xs font-semibold text-[#F5F0E8] hover:bg-[#342F2B]"
          >
            Lanjut Jelajah Pulau
          </button>
        </div>
      </div>
    </div>
  );
}

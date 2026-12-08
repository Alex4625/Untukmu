'use client';

import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function PwaRegister() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((window.navigator as unknown as { standalone?: boolean }).standalone);

    if (isStandalone) return;

    const alreadyDismissed = window.sessionStorage.getItem('pwa-banner-dismissed') === '1';
    if (alreadyDismissed) {
      return;
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);

    const ua = window.navigator.userAgent;
    const isIos = /iPhone|iPad|iPod/i.test(ua);
    const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS/i.test(ua);
    const iosTimer = isIos && isSafari ? window.setTimeout(() => setShowIosHint(true), 0) : null;

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      if (iosTimer !== null) window.clearTimeout(iosTimer);
    };
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem('pwa-banner-dismissed', '1');
    } catch {
      // Ignore storage error
    }
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  if (dismissed || (!deferredPrompt && !showIosHint)) return null;

  return (
    <div className="fixed bottom-16 right-4 z-30 max-w-xs rounded-xl border border-[#F5F0E8]/20 bg-[#1C1A18] px-3.5 py-2.5 text-xs text-[#F5F0E8] shadow-xl">
      <div className="flex items-center gap-2.5">
        <div className="flex-1">
          {deferredPrompt ? (
            <button
              type="button"
              onClick={handleInstall}
              className="inline-flex min-h-[36px] items-center gap-1.5 font-medium text-[#FFD275] hover:underline cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Install di Layar Utama</span>
            </button>
          ) : (
            <p className="leading-snug text-[#E5DDD2]">
              Simpan jadi aplikasi: tap <strong className="text-[#FFD275]">Share</strong> lalu{' '}
              <strong className="text-[#FFD275]">Add to Home Screen</strong>.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Tutup petunjuk install"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#D6CBC0] hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

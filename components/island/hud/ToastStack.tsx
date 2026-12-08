'use client';

import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useIslandStore, type ToastKind } from '@/store/useIslandStore';

const STYLES: Record<ToastKind, { wrap: string; icon: typeof Info; iconColor: string }> = {
  success: {
    wrap: 'border-[#2F6E4E] bg-[#1C1A18] text-[#F5F0E8]',
    icon: CheckCircle2,
    iconColor: 'text-[#68C794]',
  },
  info: {
    wrap: 'border-[#C96F4B] bg-[#1C1A18] text-[#F5F0E8]',
    icon: Info,
    iconColor: 'text-[#F2C567]',
  },
  warning: {
    wrap: 'border-[#D6A146] bg-[#1C1A18] text-[#F5F0E8]',
    icon: AlertCircle,
    iconColor: 'text-[#F2C567]',
  },
  error: {
    wrap: 'border-[#D95B4A] bg-[#2B1411] text-[#FFF4F2]',
    icon: AlertCircle,
    iconColor: 'text-[#FF9E91]',
  },
};

export function ToastStack() {
  const toasts = useIslandStore((s) => s.toasts);
  const dismissToast = useIslandStore((s) => s.dismissToast);

  useEffect(() => {
    if (toasts.length === 0) return;
    const timers = toasts.map((t) =>
      window.setTimeout(() => {
        dismissToast(t.id);
      }, 4200)
    );
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [toasts, dismissToast]);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed left-1/2 top-20 z-50 flex w-[calc(100vw-24px)] max-w-md -translate-x-1/2 flex-col gap-2 sm:top-24"
    >
      {toasts.map((toast) => {
        const cfg = STYLES[toast.kind];
        const Icon = cfg.icon;
        return (
          <div
            key={toast.id}
            role={toast.kind === 'error' ? 'alert' : 'status'}
            className={`animate-toast-in pointer-events-auto flex items-start gap-3 rounded-2xl border-2 px-4 py-3 shadow-xl ${cfg.wrap}`}
          >
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${cfg.iconColor}`} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold leading-snug sm:text-sm">{toast.title}</p>
              {toast.detail && (
                <p className="mt-0.5 text-xs text-[#D8CEBE]">{toast.detail}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Tutup notifikasi"
              className="flex min-h-[32px] min-w-[32px] shrink-0 items-center justify-center rounded-full text-[#D8CEBE] hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

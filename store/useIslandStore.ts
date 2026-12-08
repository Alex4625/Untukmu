import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';
import { clampCameraZoom, DEFAULT_CAMERA_ZOOM } from '@/lib/cameraControls';

export type IslandPhase =
  | 'TITLE'
  | 'EXPLORING'
  | 'VIEWING_MEMORY'
  | 'SUMMIT_UNLOCKING'
  | 'FINALE_CAKE'
  | 'FINALE_FIREWORKS'
  | 'FINALE_LETTER';

export type TransportMode = 'walk' | 'scooter';
export type CmsModalTab = 'letters' | 'quiz' | 'plans' | null;
export type ToastKind = 'info' | 'success' | 'warning' | 'error';

export interface IslandToast {
  id: string;
  kind: ToastKind;
  title: string;
  detail?: string;
}

export interface TeleportTarget {
  x: number;
  z: number;
  seq: number;
}

export interface IslandState {
  phase: IslandPhase;
  unlockedIds: number[];
  activeMemoryId: number | null;
  nearbyUnlockedId: number | null;
  isCakeBlown: boolean;
  sfxMuted: boolean;
  transportMode: TransportMode;
  minimapOpen: boolean;
  activeCmsModal: CmsModalTab;
  teleportTarget: TeleportTarget | null;
  cameraZoom: number;
  resetCameraSeq: number;
  toasts: IslandToast[];
  unlockMemory: (id: number) => void;
  openMemory: (id: number) => void;
  closeMemory: () => void;
  setPhase: (phase: IslandPhase) => void;
  setActiveMemory: (id: number | null) => void;
  setNearbyUnlockedId: (id: number | null) => void;
  markCakeBlown: () => void;
  toggleSfxMuted: () => void;
  setSfxMuted: (muted: boolean) => void;
  toggleTransportMode: () => void;
  setTransportMode: (mode: TransportMode) => void;
  setMinimapOpen: (open: boolean) => void;
  setActiveCmsModal: (tab: CmsModalTab) => void;
  requestTeleport: (x: number, z: number) => void;
  clearTeleport: () => void;
  setCameraZoom: (zoom: number) => void;
  adjustCameraZoom: (delta: number) => void;
  requestCameraReset: () => void;
  pushToast: (toast: Omit<IslandToast, 'id'>) => void;
  dismissToast: (id: string) => void;
  resetProgress: () => void;
}

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Ignore Safari private mode or quota errors
    }
  },
  removeItem: (name) => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Ignore storage errors
    }
  },
};

let toastSeq = 0;

export const useIslandStore = create<IslandState>()(
  persist(
    (set, get) => ({
      phase: 'TITLE',
      unlockedIds: [],
      activeMemoryId: null,
      nearbyUnlockedId: null,
      isCakeBlown: false,
      sfxMuted: false,
      transportMode: 'scooter',
      minimapOpen: false,
      activeCmsModal: null,
      teleportTarget: null,
      cameraZoom: DEFAULT_CAMERA_ZOOM,
      resetCameraSeq: 0,
      toasts: [],

      unlockMemory: (id) => {
        if (id < 1 || id > 12) return;
        const current = get().unlockedIds;
        if (current.includes(id)) return;
        set({ unlockedIds: [...current, id].sort((a, b) => a - b) });
      },

      openMemory: (id) => {
        if (id < 1 || id > 12) return;
        const current = get().unlockedIds;
        const nextUnlocked = current.includes(id)
          ? current
          : [...current, id].sort((a, b) => a - b);
        set({
          unlockedIds: nextUnlocked,
          activeMemoryId: id,
          minimapOpen: false,
          activeCmsModal: null,
          phase: 'VIEWING_MEMORY',
        });
      },

      closeMemory: () => {
        const { unlockedIds, isCakeBlown } = get();
        const nextPhase: IslandPhase =
          unlockedIds.length >= 12 && !isCakeBlown ? 'SUMMIT_UNLOCKING' : 'EXPLORING';
        set({
          activeMemoryId: null,
          phase: nextPhase,
        });
      },

      setPhase: (phase) => set({ phase }),

      setActiveMemory: (id) => set({ activeMemoryId: id }),

      setNearbyUnlockedId: (id) => {
        if (get().nearbyUnlockedId === id) return;
        set({ nearbyUnlockedId: id });
      },

      markCakeBlown: () => {
        if (get().isCakeBlown) return;
        set({ isCakeBlown: true });
      },

      toggleSfxMuted: () => set((state) => ({ sfxMuted: !state.sfxMuted })),

      setSfxMuted: (muted) => set({ sfxMuted: muted }),

      toggleTransportMode: () =>
        set((state) => ({
          transportMode: state.transportMode === 'walk' ? 'scooter' : 'walk',
        })),

      setTransportMode: (mode) => set({ transportMode: mode }),

      setMinimapOpen: (open) =>
        set((state) => ({
          minimapOpen: open,
          activeCmsModal: open ? null : state.activeCmsModal,
        })),

      setActiveCmsModal: (tab) =>
        set((state) => ({
          activeCmsModal: tab,
          minimapOpen: tab ? false : state.minimapOpen,
        })),

      requestTeleport: (x, z) =>
        set((state) => ({
          teleportTarget: { x, z, seq: (state.teleportTarget?.seq ?? 0) + 1 },
          minimapOpen: false,
          activeCmsModal: null,
          phase: state.phase === 'TITLE' ? 'EXPLORING' : state.phase,
        })),

      clearTeleport: () => set({ teleportTarget: null }),

      setCameraZoom: (zoom) => set({ cameraZoom: clampCameraZoom(zoom) }),

      adjustCameraZoom: (delta) =>
        set((state) => ({ cameraZoom: clampCameraZoom(state.cameraZoom + delta) })),

      requestCameraReset: () =>
        set((state) => ({
          cameraZoom: DEFAULT_CAMERA_ZOOM,
          resetCameraSeq: state.resetCameraSeq + 1,
        })),

      pushToast: (toast) => {
        const id = `toast-${++toastSeq}`;
        set((state) => ({
          toasts: [...state.toasts.slice(-2), { ...toast, id }],
        }));
      },

      dismissToast: (id) =>
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        })),

      resetProgress: () =>
        set({
          phase: 'TITLE',
          unlockedIds: [],
          activeMemoryId: null,
          nearbyUnlockedId: null,
          isCakeBlown: false,
          minimapOpen: false,
          activeCmsModal: null,
          teleportTarget: null,
        }),
    }),
    {
      name: 'untuk-sayangku-island-v3',
      storage: createJSONStorage(() =>
        typeof window === 'undefined' ? noopStorage : safeLocalStorage
      ),
      partialize: (state) => ({
        unlockedIds: state.unlockedIds,
        isCakeBlown: state.isCakeBlown,
        sfxMuted: state.sfxMuted,
        transportMode: state.transportMode,
      }),
    }
  )
);

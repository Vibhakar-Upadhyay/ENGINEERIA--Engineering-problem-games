import { create } from 'zustand';
import { SETTINGS_STORAGE_KEY } from '@/lib/validation/storage';

export type ThemeMode = 'dark' | 'light';

export interface SettingsState {
  theme: ThemeMode;
  soundEnabled: boolean;
  reducedMotion: boolean;
  setTheme: (theme: ThemeMode) => void;
  toggleSound: () => void;
  setReducedMotion: (enabled: boolean) => void;
}

function loadSettings(): { theme: ThemeMode; soundEnabled: boolean; reducedMotion: boolean } {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { theme: 'light', soundEnabled: false, reducedMotion: false };
    }
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { theme: 'light', soundEnabled: false, reducedMotion: false };
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      soundEnabled: Boolean(parsed.soundEnabled),
      reducedMotion: Boolean(parsed.reducedMotion),
    };
  } catch {
    return { theme: 'light', soundEnabled: false, reducedMotion: false };
  }
}

function persistSettings(state: { theme: ThemeMode; soundEnabled: boolean; reducedMotion: boolean }) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

const initial = loadSettings();

export const useSettingsStore = create<SettingsState>((set, get) => ({
  theme: initial.theme,
  soundEnabled: initial.soundEnabled,
  reducedMotion: initial.reducedMotion,
  setTheme: (theme) => {
    set({ theme });
    persistSettings({
      theme,
      soundEnabled: get().soundEnabled,
      reducedMotion: get().reducedMotion,
    });
  },
  toggleSound: () => {
    const next = !get().soundEnabled;
    set({ soundEnabled: next });
    persistSettings({
      theme: get().theme,
      soundEnabled: next,
      reducedMotion: get().reducedMotion,
    });
  },
  setReducedMotion: (reducedMotion) => {
    set({ reducedMotion });
    persistSettings({
      theme: get().theme,
      soundEnabled: get().soundEnabled,
      reducedMotion,
    });
  },
}));

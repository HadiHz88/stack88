import { create } from 'zustand';

import type { ThemeMode, ThemeState } from './theme.types';
import { applyTheme, persistTheme, readStoredTheme, watchSystemTheme } from './theme.utils';

const initialMode = readStoredTheme();
applyTheme(initialMode);

export const useThemeStore = create<ThemeState>((set) => ({
  mode: initialMode,
  setMode: (mode: ThemeMode) => {
    persistTheme(mode);
    applyTheme(mode);
    set({ mode });
  },
}));

watchSystemTheme(() => {
  if (useThemeStore.getState().mode === 'system') {
    applyTheme('system');
  }
});

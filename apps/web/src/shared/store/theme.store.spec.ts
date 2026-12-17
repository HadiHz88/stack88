import { afterEach, describe, expect, it, vi } from 'vitest';

import { THEME_STORAGE_KEY } from './theme.constants';
import { useThemeStore } from './theme.store';

// The store subscribes when its module loads, so the fake must exist before the import runs.
const systemTheme = vi.hoisted(() => {
  const listeners = new Set<() => void>();
  const query = {
    matches: false,
    addEventListener: (_type: 'change', listener: () => void) => listeners.add(listener),
  };
  globalThis.matchMedia = (() => query) as unknown as typeof globalThis.matchMedia;

  return {
    switchTo(dark: boolean) {
      query.matches = dark;
      for (const listener of listeners) {
        listener();
      }
    },
  };
});

afterEach(() => {
  window.localStorage.clear();
  document.documentElement.classList.remove('dark');
  useThemeStore.getState().setMode('system');
});

describe('useThemeStore', () => {
  it('applies and persists explicit light and dark modes', () => {
    useThemeStore.getState().setMode('dark');

    expect(useThemeStore.getState().mode).toBe('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    useThemeStore.getState().setMode('light');

    expect(useThemeStore.getState().mode).toBe('light');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('follows the operating system while set to system, and only then', () => {
    systemTheme.switchTo(true);
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    useThemeStore.getState().setMode('light');
    systemTheme.switchTo(true);
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    systemTheme.switchTo(false);
  });
});

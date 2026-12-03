import { afterEach, describe, expect, it } from 'vitest';

import { THEME_STORAGE_KEY } from './theme.constants';
import { useThemeStore } from './theme.store';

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
});

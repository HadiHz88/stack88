import { describe, expect, it } from 'vitest';

import { formatDuration, formatPercent } from './ui.utils.js';

describe('formatDuration', () => {
  it('shows tenths of a second under a minute and minutes past it', () => {
    expect(formatDuration(1234)).toBe('1.2s');
    expect(formatDuration(65_000)).toBe('1m 05s');
  });
});

describe('formatPercent', () => {
  it('pads to the width of 100%', () => {
    expect(formatPercent(0.07)).toBe('  7%');
    expect(formatPercent(1)).toBe('100%');
  });
});

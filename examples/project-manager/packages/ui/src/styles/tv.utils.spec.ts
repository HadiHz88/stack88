import { describe, expect, it } from 'vitest';

import { cn, tv } from './tv.utils.js';

describe('tv.utils', () => {
  it('keeps named theme shadows next to shadow colours', () => {
    expect(cn('shadow-ledge', 'shadow-accent-strong')).toBe('shadow-ledge shadow-accent-strong');
    expect(tv({ base: 'shadow-ledge shadow-accent-strong' })()).toBe(
      'shadow-ledge shadow-accent-strong',
    );
  });

  it('still resolves conflicting utilities', () => {
    expect(cn('px-2', false, 'px-4')).toBe('px-4');
    expect(tv({ base: 'p-2' })({ class: 'p-4' })).toBe('p-4');
  });
});

import { describe, expect, it } from 'vitest';

import { assertSafeStorageKey } from './storage.key.js';

describe('assertSafeStorageKey', () => {
  it('accepts nested keys with the characters object stores use', () => {
    expect(() => assertSafeStorageKey('avatars/2026/a-b_c.1.png')).not.toThrow();
  });

  it.each(['', '../secrets.env', 'avatars/../../etc/passwd', 'a/..', '/leading', 'a//b', 'a/'])(
    'rejects %j',
    (key) => {
      expect(() => assertSafeStorageKey(key)).toThrow(/Unsafe storage key/);
    },
  );

  it('rejects a key past the length limit', () => {
    expect(() => assertSafeStorageKey('a'.repeat(513))).toThrow(/Unsafe storage key/);
  });
});

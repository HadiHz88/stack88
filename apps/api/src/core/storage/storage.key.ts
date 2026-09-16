const KEY_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._/-]*$/;

const MAX_KEY_LENGTH = 512;

// Keys are generated server-side, so a bad one is a bug rather than bad input —
// hence a plain Error. The local provider maps keys onto real paths, which is
// what makes traversal segments worth refusing everywhere.
export function assertSafeStorageKey(key: string): void {
  const safe =
    key.length <= MAX_KEY_LENGTH &&
    KEY_PATTERN.test(key) &&
    !key.endsWith('/') &&
    !key.includes('//') &&
    !key.split('/').includes('..');

  if (!safe) {
    throw new Error(`Unsafe storage key: ${JSON.stringify(key)}`);
  }
}

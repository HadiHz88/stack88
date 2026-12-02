import { afterEach, describe, expect, it } from 'vitest';

import { getLocale, i18n, setLocale } from './i18n';

afterEach(async () => {
  await setLocale('en');
});

describe('web i18next instance', () => {
  it('defaults to English and switches to French with single-brace interpolation', async () => {
    expect(getLocale()).toBe('en');
    expect(i18n.t('signedIn.greeting', { ns: 'auth', name: 'Ada' })).toBe('Hello Ada.');

    await setLocale('fr');
    expect(getLocale()).toBe('fr');
    expect(i18n.t('signedIn.greeting', { ns: 'auth', name: 'Ada' })).toBe('Bonjour Ada.');
    expect(i18n.t('forgotPassword.sentBody', { ns: 'auth', email: 'ada@example.com' })).toContain(
      'ada@example.com',
    );
  });
});

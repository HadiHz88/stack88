import { afterEach, describe, expect, it } from 'vitest';

import { getLocale, setLocale, t } from './i18n';

afterEach(() => {
  setLocale('en');
});

describe('web i18n store', () => {
  it('defaults to English and switches to French with placeholder interpolation', () => {
    expect(getLocale()).toBe('en');
    expect(t('auth.signedIn.greeting', { name: 'Ada' })).toBe('Hello Ada.');

    setLocale('fr');
    expect(getLocale()).toBe('fr');
    expect(t('auth.signedIn.greeting', { name: 'Ada' })).toBe('Bonjour Ada.');
    expect(t('auth.forgotPassword.sentBody', { email: 'ada@example.com' })).toContain(
      'ada@example.com',
    );
  });
});

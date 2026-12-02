import { afterEach, describe, expect, it } from 'vitest';

import { getLocale, setLocale, t } from './i18n';

afterEach(() => {
  setLocale('en');
});

describe('mobile i18n store', () => {
  it('switches locales and interpolates shared @monostack-kit/i18n catalogs', () => {
    expect(getLocale()).toBe('en');
    expect(t('auth.signIn.title')).toBe('Sign in');

    setLocale('fr');
    expect(getLocale()).toBe('fr');
    expect(t('auth.signIn.title')).toBe('Connexion');
    expect(t('auth.signedIn.greeting', { name: 'Ada' })).toBe('Bonjour Ada.');
  });
});

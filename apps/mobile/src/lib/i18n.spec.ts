import { afterEach, describe, expect, it } from 'vitest';

import { getLocale, i18n, setLocale } from './i18n';

afterEach(async () => {
  await setLocale('en');
});

describe('mobile i18next instance', () => {
  it('switches locales and interpolates shared @monostack-kit/i18n catalogs', async () => {
    expect(getLocale()).toBe('en');
    expect(i18n.t('signIn.title', { ns: 'auth' })).toBe('Sign in');

    await setLocale('fr');
    expect(getLocale()).toBe('fr');
    expect(i18n.t('signIn.title', { ns: 'auth' })).toBe('Connexion');
    expect(i18n.t('signedIn.greeting', { ns: 'auth', name: 'Ada' })).toBe('Bonjour Ada.');
  });
});

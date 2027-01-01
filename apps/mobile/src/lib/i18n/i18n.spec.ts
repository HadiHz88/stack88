import { afterEach, describe, expect, it } from 'vitest';

import { SUPPORTED_LOCALES } from '@stack88/i18n';

import { getLocale, i18n, setLocale } from './i18n';
import { I18N_RESOURCES } from './i18n.constants';

afterEach(async () => {
  await setLocale('en');
});

describe('mobile i18next instance', () => {
  it('defaults to English', () => {
    expect(getLocale()).toBe('en');
    expect(i18n.t('signIn.title', { ns: 'auth' })).toBe('Sign in');
  });

  it.each(SUPPORTED_LOCALES)(
    'switches to %s and interpolates the shared catalogs',
    async (locale) => {
      await setLocale(locale);

      expect(getLocale()).toBe(locale);
      expect(i18n.t('signedIn.greeting', { ns: 'auth', name: 'Ada' })).toBe(
        I18N_RESOURCES[locale].auth.signedIn.greeting.replace('{name}', 'Ada'),
      );
    },
  );
});

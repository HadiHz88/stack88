import { afterEach, describe, expect, it } from 'vitest';

import { SUPPORTED_LOCALES } from '@stack88/i18n';

import { getLocale, i18n, setLocale } from './i18n';
import { I18N_RESOURCES } from './i18n.constants';

afterEach(async () => {
  await setLocale('en');
});

describe('web i18next instance', () => {
  it('defaults to English', () => {
    expect(getLocale()).toBe('en');
    expect(i18n.t('signedIn.greeting', { ns: 'auth', name: 'Ada' })).toBe('Hello Ada.');
  });

  it.each(SUPPORTED_LOCALES)('switches to %s with single-brace interpolation', async (locale) => {
    await setLocale(locale);

    expect(getLocale()).toBe(locale);
    expect(i18n.t('signedIn.greeting', { ns: 'auth', name: 'Ada' })).toBe(
      I18N_RESOURCES[locale].auth.signedIn.greeting.replace('{name}', 'Ada'),
    );
  });

  it('switches the document to right to left for Arabic and picks Arabic plural forms', async () => {
    await setLocale('ar');

    expect(document.documentElement).toHaveAttribute('dir', 'rtl');
    expect(document.documentElement).toHaveAttribute('lang', 'ar');
    expect(i18n.t('admin.bulk.banned', { ns: 'users', count: 2 })).toBe('تم حظر مستخدمَين.');
    expect(i18n.t('admin.bulk.banned', { ns: 'users', count: 11 })).toBe('تم حظر 11 مستخدمًا.');

    await setLocale('en');

    expect(document.documentElement).toHaveAttribute('dir', 'ltr');
  });
});

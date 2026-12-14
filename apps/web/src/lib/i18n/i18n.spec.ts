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

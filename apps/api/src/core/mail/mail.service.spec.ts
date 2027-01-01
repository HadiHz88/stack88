import { I18nModule } from '@nestjs/i18n';
import { Test } from '@nestjs/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { localeDirection, SUPPORTED_LOCALES } from '@stack88/i18n';
import enCommon from '@stack88/i18n/locales/en/common.json' with { type: 'json' };

import { APP_CATALOGS } from '../i18n/i18n.constants.js';
import { createI18nOptions } from '../i18n/i18n.options.js';
import { MailOutboxService } from './mail-outbox.service.js';
import { MailService } from './mail.service.js';

const url = 'http://localhost:3000/api/auth/reset-password/abc?callbackURL=%2Freset&x=1';

async function setup() {
  const queue = vi.fn<MailOutboxService['queue']>(async () => {});
  const moduleRef = await Test.createTestingModule({
    imports: [I18nModule.forRootAsync({ useFactory: () => createI18nOptions(false) })],
    providers: [MailService, { provide: MailOutboxService, useValue: { queue } }],
  }).compile();

  return {
    mail: moduleRef.get(MailService),
    sent: () => {
      const message = queue.mock.lastCall?.[0];
      if (!message) {
        throw new Error('No mail was queued');
      }
      return message;
    },
  };
}

describe('MailService', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each(SUPPORTED_LOCALES)(
    'writes in %s as the best Accept-Language match and escapes the name',
    async (locale) => {
      const { common, emails } = APP_CATALOGS[locale];
      const { mail, sent } = await setup();
      const name = '<img src=x onerror="alert(1)">';

      await mail.sendResetPassword({
        to: 'ada@example.com',
        name,
        url,
        expiresInMinutes: 60,
        locale: `xx;q=1, ${locale}-CA;q=0.8`,
      });

      const message = sent();
      expect(message).toMatchObject({
        to: 'ada@example.com',
        locale,
        subject: emails.resetPassword.subject.replace('{appName}', common.appName),
      });
      expect(message.html).toContain(`<html dir="${localeDirection(locale)}" lang="${locale}">`);
      expect(message.html).not.toContain('<img');
      expect(message.html).toContain(`href="${url.replace('&', '&amp;')}"`);
      expect(message.text).toContain(emails.resetPassword.greeting.replace('{name}', name));
      expect(message.text).toContain(url);
    },
  );

  it('queues the mail with the moment its link stops working', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-22T10:00:00.000Z') });
    const { mail, sent } = await setup();

    await mail.sendMagicLink({ to: 'ada@example.com', url, expiresInMinutes: 5 });

    expect(sent().expiresAt).toBe('2026-12-22T10:05:00.000Z');
  });

  it('greets without a name when there is none', async () => {
    const { mail, sent } = await setup();

    await mail.sendResetPassword({ to: 'ada@example.com', name: ' ', url, expiresInMinutes: 60 });

    expect(sent().locale).toBe('en');
    expect(sent().text).toMatch(/^Hello,$/m);
  });

  it.each(SUPPORTED_LOCALES)('writes the code in both parts in %s', async (locale) => {
    const { common, emails } = APP_CATALOGS[locale];
    const { mail, sent } = await setup();

    await mail.sendOneTimeCode({
      to: 'ada@example.com',
      code: '042137',
      purpose: 'sign-in',
      expiresInMinutes: 5,
      locale: `${locale}-LB,${locale};q=0.9`,
    });

    const message = sent();
    expect(message.subject).toBe(
      emails.oneTimeCode.signIn.subject.replace('{appName}', common.appName),
    );
    expect(message.html).toContain('042137');
    expect(message.text).toContain('042137');
  });

  it.each(SUPPORTED_LOCALES)(
    'tells about an account change in %s with no link and no code',
    async (locale) => {
      const { mail, sent } = await setup();

      await mail.sendAccountNotice({ to: 'ada@example.com', notice: 'accountDeleted', locale });

      const message = sent();
      expect(message).toMatchObject({ to: 'ada@example.com', locale });
      expect(message.subject).toContain(APP_CATALOGS[locale].common.appName);
      expect(message.text).not.toContain('http');
      expect(message.html).not.toContain('{');
    },
  );

  it('sends the magic link with its expiry', async () => {
    const { mail, sent } = await setup();

    await mail.sendMagicLink({ to: 'ada@example.com', url, expiresInMinutes: 5 });

    const message = sent();
    expect(message.subject).toBe(`Sign in to ${enCommon.appName}`);
    expect(message.text).toContain(url);
    expect(message.text).toContain('expires in 5 minutes');
  });
});

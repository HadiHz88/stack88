import { I18nModule } from '@nestjs/i18n';
import { Test } from '@nestjs/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import arCommon from '@stack88/i18n/locales/ar/common.json' with { type: 'json' };
import enCommon from '@stack88/i18n/locales/en/common.json' with { type: 'json' };
import frCommon from '@stack88/i18n/locales/fr/common.json' with { type: 'json' };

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

  it('writes in the best Accept-Language match and escapes the name', async () => {
    const { mail, sent } = await setup();
    const name = '<img src=x onerror="alert(1)">';

    await mail.sendResetPassword({
      to: 'ada@example.com',
      name,
      url,
      expiresInMinutes: 60,
      locale: 'de;q=1, fr-CA;q=0.8',
    });

    const message = sent();
    expect(message).toMatchObject({
      to: 'ada@example.com',
      locale: 'fr',
      subject: `Réinitialisez votre mot de passe ${frCommon.appName}`,
    });
    expect(message.html).toContain('<html dir="ltr" lang="fr">');
    expect(message.html).not.toContain('<img');
    expect(message.html).toContain(`href="${url.replace('&', '&amp;')}"`);
    expect(message.text).toContain(`Bonjour ${name},`);
    expect(message.text).toContain(url);
  });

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

  it('writes Arabic right to left with the code in both parts', async () => {
    const { mail, sent } = await setup();

    await mail.sendOneTimeCode({
      to: 'ada@example.com',
      code: '042137',
      purpose: 'sign-in',
      expiresInMinutes: 5,
      locale: 'ar-LB,ar;q=0.9',
    });

    const message = sent();
    expect(message.subject).toBe(`رمز تسجيل الدخول إلى ${arCommon.appName}`);
    expect(message.html).toContain('<html dir="rtl" lang="ar">');
    expect(message.html).toContain('042137');
    expect(message.text).toContain('042137');
  });

  it('tells about an account change with no link and no code', async () => {
    const { mail, sent } = await setup();

    await mail.sendAccountNotice({ to: 'ada@example.com', notice: 'accountDeleted', locale: 'fr' });

    const message = sent();
    expect(message).toMatchObject({ to: 'ada@example.com', locale: 'fr' });
    expect(message.subject).toContain(frCommon.appName);
    expect(message.text).not.toContain('http');
    expect(message.html).not.toContain('{');
  });

  it('sends the magic link with its expiry', async () => {
    const { mail, sent } = await setup();

    await mail.sendMagicLink({ to: 'ada@example.com', url, expiresInMinutes: 5 });

    const message = sent();
    expect(message.subject).toBe(`Sign in to ${enCommon.appName}`);
    expect(message.text).toContain(url);
    expect(message.text).toContain('expires in 5 minutes');
  });
});

import { I18nModule } from '@nestjs/i18n';
import { Mailer, type MailSendOptions } from '@nestjs/mail';
import { Test } from '@nestjs/testing';
import { describe, expect, it, vi } from 'vitest';

import { createI18nOptions } from '../i18n/i18n.options.js';
import { MailService } from './mail.service.js';

const url = 'http://localhost:3000/api/auth/reset-password/abc?callbackURL=%2Freset&x=1';

async function setup() {
  const send = vi.fn<(message: MailSendOptions) => Promise<void>>(async () => {});
  const moduleRef = await Test.createTestingModule({
    imports: [I18nModule.forRootAsync({ useFactory: () => createI18nOptions(false) })],
    providers: [MailService, { provide: Mailer, useValue: { send } }],
  }).compile();

  return {
    mail: moduleRef.get(MailService),
    sent: () => {
      const message = send.mock.lastCall?.[0];
      if (!message) {
        throw new Error('No mail was sent');
      }
      return { ...message, html: String(message.html), text: String(message.text) };
    },
  };
}

describe('MailService', () => {
  it('writes in the best Accept-Language match and escapes the name', async () => {
    const { mail, sent } = await setup();
    const name = '<img src=x onerror="alert(1)">';

    await mail.sendResetPassword({
      to: 'ada@example.com',
      name,
      url,
      locale: 'de;q=1, fr-CA;q=0.8',
    });

    const message = sent();
    expect(message).toMatchObject({
      to: 'ada@example.com',
      locale: 'fr',
      subject: 'Réinitialisez votre mot de passe stack88',
    });
    expect(message.html).toContain('<html dir="ltr" lang="fr">');
    expect(message.html).not.toContain('<img');
    expect(message.html).toContain(`href="${url.replace('&', '&amp;')}"`);
    expect(message.text).toContain(`Bonjour ${name},`);
    expect(message.text).toContain(url);
  });

  it('keys every mail, so a retried send is delivered once', async () => {
    const { mail, sent } = await setup();
    const input = { to: 'ada@example.com', url, expiresInMinutes: 5 };

    await mail.sendMagicLink(input);
    const first = sent().idempotencyKey;
    await mail.sendMagicLink(input);

    expect(first).toEqual(expect.any(String));
    expect(sent().idempotencyKey).not.toBe(first);
  });

  it('greets without a name when there is none', async () => {
    const { mail, sent } = await setup();

    await mail.sendResetPassword({ to: 'ada@example.com', name: ' ', url });

    expect(sent().locale).toBe('en');
    expect(sent().text).toMatch(/^Hello,$/m);
  });

  it('writes Arabic right to left with the code in both parts', async () => {
    const { mail, sent } = await setup();

    await mail.sendOneTimeCode({
      to: 'ada@example.com',
      code: '042137',
      purpose: 'two-factor',
      expiresInMinutes: 5,
      locale: 'ar-LB,ar;q=0.9',
    });

    const message = sent();
    expect(message.subject).toBe('رمز التحقق من stack88');
    expect(message.html).toContain('<html dir="rtl" lang="ar">');
    expect(message.html).toContain('042137');
    expect(message.text).toContain('042137');
  });

  it('sends the magic link with its expiry', async () => {
    const { mail, sent } = await setup();

    await mail.sendMagicLink({ to: 'ada@example.com', url, expiresInMinutes: 5 });

    const message = sent();
    expect(message.subject).toBe('Sign in to stack88');
    expect(message.text).toContain(url);
    expect(message.text).toContain('expires in 5 minutes');
  });
});

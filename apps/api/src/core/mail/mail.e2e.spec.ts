import { Mailer, type MailSendOptions } from '@nestjs/mail';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import arCommon from '@stack88/i18n/locales/ar/common.json' with { type: 'json' };
import frCommon from '@stack88/i18n/locales/fr/common.json' with { type: 'json' };

import { createInMemoryTestApp } from '../../test/test-app.factory.js';
import type { TestApp } from '../../test/test-app.types.js';
import { signUp } from '../../test/test-auth.utils.js';
import { WEB_JSON_HEADERS, WEB_ORIGIN } from '../../test/test.constants.js';
import { MailOutboxService } from './mail-outbox.service.js';

const EMAIL = 'ada@example.com';

describe('Auth emails (e2e)', () => {
  let api: TestApp;

  beforeAll(async () => {
    api = await createInMemoryTestApp();
    return api.close;
  });

  beforeAll(async () => {
    await signUp(api.adapter, {
      name: 'Ada Lovelace',
      email: EMAIL,
      password: 'super-secure-password',
    });
  });

  const resetRequest = (email: string, acceptLanguage = 'en') =>
    api.adapter.inject({
      method: 'POST',
      url: '/api/auth/request-password-reset',
      headers: { ...WEB_JSON_HEADERS, 'accept-language': acceptLanguage },
      payload: JSON.stringify({ email, redirectTo: `${WEB_ORIGIN}/reset` }),
    });

  async function requestPasswordReset(
    acceptLanguage: string,
  ): Promise<MailSendOptions | undefined> {
    const send = vi.spyOn(api.app.get(Mailer), 'send');

    const response = await resetRequest(EMAIL, acceptLanguage);
    expect(response.statusCode).toBe(200);
    await api.settle();

    // `send` is overloaded; the service only uses the options form.
    return (send.mock.lastCall as [MailSendOptions?] | undefined)?.[0];
  }

  // A reply that waited for the email would tell who has an account: an unknown address
  // answers at once.
  it('answers a reset request before the email is saved', async () => {
    let save = () => {};
    vi.spyOn(api.app.get(MailOutboxService), 'queue').mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          save = resolve;
        }),
    );

    const answer = await Promise.race([
      resetRequest(EMAIL),
      new Promise<'still waiting'>((resolve) => setTimeout(resolve, 1_000, 'still waiting')),
    ]);
    save();
    await api.settle();

    expect(answer).not.toBe('still waiting');
  });

  it('writes in the language the request asks for', async () => {
    const message = await requestPasswordReset('fr-FR,fr;q=0.9,en;q=0.8');

    expect(message).toMatchObject({
      to: EMAIL,
      subject: `Réinitialisez votre mot de passe ${frCommon.appName}`,
    });
  });

  it('writes Arabic right to left', async () => {
    const message = await requestPasswordReset('ar-LB,ar;q=0.9');

    expect(message?.subject).toBe(`أعد تعيين كلمة مرور ${arCommon.appName}`);
    expect(String(message?.html)).toContain('<html dir="rtl" lang="ar">');
  });
});

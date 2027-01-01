import { Mailer, type MailSendOptions } from '@nestjs/mail';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { localeDirection, SUPPORTED_LOCALES } from '@stack88/i18n';

import { createInMemoryTestApp } from '../../test/test-app.factory.js';
import type { TestApp } from '../../test/test-app.types.js';
import { signUp } from '../../test/test-auth.utils.js';
import { WEB_JSON_HEADERS, WEB_ORIGIN } from '../../test/test.constants.js';
import { APP_CATALOGS } from '../i18n/i18n.constants.js';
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

  it.each(SUPPORTED_LOCALES)('writes in %s when the request asks for it', async (locale) => {
    const { common, emails } = APP_CATALOGS[locale];

    const message = await requestPasswordReset(`${locale}-LB,${locale};q=0.9,en;q=0.8`);

    expect(message).toMatchObject({
      to: EMAIL,
      subject: emails.resetPassword.subject.replace('{appName}', common.appName),
    });
    expect(String(message?.html)).toContain(
      `<html dir="${localeDirection(locale)}" lang="${locale}">`,
    );
  });
});

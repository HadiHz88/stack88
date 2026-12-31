import { getDrizzleToken } from '@nestjs/drizzle';
import { Mailer, type MailSendOptions } from '@nestjs/mail';
import { StorageDisk } from '@nestjs/storage';
import { ThrottlerStorage } from '@nestjs/throttler';
import { eq } from 'drizzle-orm';
import { beforeAll, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';

import enCommon from '@stack88/i18n/locales/en/common.json' with { type: 'json' };
import { ERROR_CODES, imageUploadSchema } from '@stack88/schemas';

import type { DrizzleDb } from '../../../database/database.types.js';
import { accounts, sessions, users } from '../../../database/schema/index.js';
import { createInMemoryTestApp } from '../../../test/test-app.factory.js';
import type { TestApp } from '../../../test/test-app.types.js';
import {
  lastMailedCode,
  sessionCookie,
  signUp,
  totpFromUri,
} from '../../../test/test-auth.utils.js';
import { PNG_HEX, WEB_JSON_HEADERS } from '../../../test/test.constants.js';

const PASSWORD = 'super-secure-password';
const WRONG_PASSWORD = 'not-the-right-password';

describe('Account changes (e2e)', () => {
  let api: TestApp;
  let db: DrizzleDb;
  let send: MockInstance<Mailer['send']>;

  const request = (method: 'GET' | 'POST' | 'PUT', url: string, cookie: string, body?: unknown) =>
    api.adapter.inject({
      method,
      url,
      headers: { ...WEB_JSON_HEADERS, cookie },
      ...(body === undefined ? {} : { payload: JSON.stringify(body) }),
    });

  const join = async (name: string) => {
    const email = `${name}@example.com`;
    const cookie = await signUp(api.adapter, { name, email, password: PASSWORD });
    await api.settle();
    send.mockClear();
    return { email, cookie };
  };

  const joinWithoutPassword = async (name: string) => {
    const person = await join(name);
    const user = await findUser(person.email);
    await db.delete(accounts).where(eq(accounts.userId, user?.id ?? ''));
    return person;
  };

  const joinWithTwoFactor = async (name: string) => {
    const { email, cookie } = await join(name);
    const enable = await request('POST', '/api/auth/two-factor/enable', cookie, {
      password: PASSWORD,
    });
    const { totpURI, backupCodes } = enable.json<{ totpURI: string; backupCodes: string[] }>();
    const activated = await request('POST', '/api/auth/two-factor/verify-totp', cookie, {
      code: totpFromUri(totpURI),
    });
    return {
      email,
      cookie: sessionCookie(activated.headers['set-cookie']),
      totpURI,
      backupCode: backupCodes[0] ?? '',
    };
  };

  const findUser = async (email: string) => {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  };

  const requestChange = (cookie: string, newEmail: string, proof: unknown) =>
    request('POST', '/v1/users/me/email/code', cookie, { newEmail, proof });

  const changeEmail = (cookie: string, newEmail: string, code: string) =>
    request('PUT', '/v1/users/me/email', cookie, { newEmail, code });

  const deleteMe = (cookie: string, proof: unknown) =>
    request('POST', '/v1/users/me/delete', cookie, { proof });

  const signIn = (email: string) =>
    request('POST', '/api/auth/sign-in/email', '', { email, password: PASSWORD });

  beforeAll(async () => {
    api = await createInMemoryTestApp({
      override: (builder) =>
        builder.overrideProvider(ThrottlerStorage).useValue({
          increment: () =>
            Promise.resolve({
              totalHits: 1,
              timeToExpire: 60,
              isBlocked: false,
              timeToBlockExpire: 0,
            }),
        }),
    });
    db = api.app.get<DrizzleDb>(getDrizzleToken());
    return api.close;
  });

  beforeEach(() => {
    send = vi.spyOn(api.app.get(Mailer), 'send');
    send.mockClear();
  });

  it('needs a session for every step', async () => {
    const responses = await Promise.all([
      request('GET', '/v1/users/me/identity', ''),
      request('POST', '/v1/users/me/identity/code', ''),
      requestChange('', 'new@example.com', { password: PASSWORD }),
      changeEmail('', 'new@example.com', '000000'),
      deleteMe('', { password: PASSWORD }),
    ]);

    expect(responses.map(({ statusCode }) => statusCode)).toEqual([401, 401, 401, 401, 401]);
  });

  describe('changing the email', () => {
    it('switches only once the new address confirms, and tells the old one', async () => {
      const { email, cookie } = await join('ada');
      const newEmail = 'ada.lovelace@example.com';

      const requested = await requestChange(cookie, 'Ada.Lovelace@example.com', {
        password: PASSWORD,
      });
      expect(requested.json()).toEqual({ expiresInMinutes: 10 });
      await api.settle();
      expect(send).toHaveBeenLastCalledWith(
        expect.objectContaining({
          to: newEmail,
          subject: `Confirm your new ${enCommon.appName} email`,
        }),
      );
      expect(await findUser(newEmail)).toBeUndefined();

      const changed = await changeEmail(cookie, newEmail, lastMailedCode(send));
      expect(changed.json()).toMatchObject({ email: newEmail });
      await api.settle();
      expect(send).toHaveBeenLastCalledWith(
        expect.objectContaining({
          to: email,
          subject: `Your ${enCommon.appName} email was changed`,
        }),
      );

      expect((await findUser(newEmail))?.emailVerified).toBe(true);
      expect((await request('GET', '/v1/users/me', cookie)).json()).toMatchObject({
        email: newEmail,
      });
      expect((await signIn(email)).statusCode).toBe(401);
      expect((await signIn(newEmail)).statusCode).toBe(200);
    });

    it('refuses a wrong or missing password before mailing anything', async () => {
      const { cookie } = await join('grace');

      for (const proof of [{ password: WRONG_PASSWORD }, {}, { code: '000000' }]) {
        const response = await requestChange(cookie, 'grace.hopper@example.com', proof);
        expect(response.statusCode).toBe(400);
        expect(response.json()).toMatchObject({ errorCode: ERROR_CODES.INVALID_PASSWORD });
      }

      await api.settle();
      expect(send).not.toHaveBeenCalled();
    });

    it('answers a taken address like a free one, and mails nobody', async () => {
      const taken = await join('mary');
      const { cookie } = await join('dorothy');

      const response = await requestChange(cookie, taken.email, { password: PASSWORD });

      expect(response.json()).toEqual({ expiresInMinutes: 10 });
      await api.settle();
      expect(send).not.toHaveBeenCalled();
    });

    it('refuses an address someone took after the code was sent', async () => {
      const { email, cookie } = await join('katherine');
      const newEmail = 'contested@example.com';
      await requestChange(cookie, newEmail, { password: PASSWORD });
      await api.settle();
      const code = lastMailedCode(send);
      await join('contested');

      const response = await changeEmail(cookie, newEmail, code);

      expect(response.statusCode).toBe(409);
      expect(response.json()).toMatchObject({ errorCode: ERROR_CODES.EMAIL_TAKEN });
      expect(await findUser(email)).toBeDefined();
    });

    it('binds a code to its address and drops it after five wrong guesses', async () => {
      const { cookie } = await join('joan');
      const newEmail = 'joan.clarke@example.com';
      await requestChange(cookie, newEmail, { password: PASSWORD });
      await api.settle();
      const code = lastMailedCode(send);
      const wrong = code === '000000' ? '111111' : '000000';

      expect((await changeEmail(cookie, 'other@example.com', code)).statusCode).toBe(400);
      for (let guess = 0; guess < 5; guess += 1) {
        expect((await changeEmail(cookie, newEmail, wrong)).json()).toMatchObject({
          errorCode: ERROR_CODES.INVALID_CODE,
        });
      }
      expect((await changeEmail(cookie, newEmail, code)).statusCode).toBe(400);
    });

    it('stops a reset link already in the old inbox', async () => {
      const { email, cookie } = await join('radia');
      const newEmail = 'radia.perlman@example.com';
      await request('POST', '/api/auth/request-password-reset', '', { email });
      await api.settle();
      const [message] = (send.mock.lastCall ?? []) as [MailSendOptions?];
      const token = /reset-password\/([^?\s]+)/.exec(String(message?.text))?.[1];
      expect(token).toBeDefined();

      await requestChange(cookie, newEmail, { password: PASSWORD });
      await api.settle();
      await changeEmail(cookie, newEmail, lastMailedCode(send));

      const reset = await request('POST', '/api/auth/reset-password', '', {
        token,
        newPassword: 'chosen-by-someone-else',
      });
      expect(reset.statusCode).toBe(400);
      expect((await signIn(newEmail)).statusCode).toBe(200);
    });
  });

  describe('proving who you are', () => {
    it('asks for the password, or a mailed code when there is none', async () => {
      const withPassword = await join('barbara');
      const without = await joinWithoutPassword('frances');

      expect((await request('GET', '/v1/users/me/identity', withPassword.cookie)).json()).toEqual({
        factor: 'password',
        twoFactor: false,
      });
      expect((await request('GET', '/v1/users/me/identity', without.cookie)).json()).toEqual({
        factor: 'email-code',
        twoFactor: false,
      });

      await request('POST', '/v1/users/me/identity/code', without.cookie);
      await api.settle();
      expect(send).toHaveBeenLastCalledWith(
        expect.objectContaining({
          to: without.email,
          subject: `Confirm it is you on ${enCommon.appName}`,
        }),
      );
      const code = lastMailedCode(send);

      expect((await deleteMe(without.cookie, { password: PASSWORD })).json()).toMatchObject({
        errorCode: ERROR_CODES.INVALID_CODE,
      });
      expect((await deleteMe(without.cookie, { code })).statusCode).toBe(200);
      expect(await findUser(without.email)).toBeUndefined();
    });

    it('also asks for the app or a backup code with two-step verification on', async () => {
      const { email, cookie, totpURI, backupCode } = await joinWithTwoFactor('annie');
      const refused = { errorCode: ERROR_CODES.INVALID_TWO_FACTOR_CODE };

      expect((await request('GET', '/v1/users/me/identity', cookie)).json()).toEqual({
        factor: 'password',
        twoFactor: true,
      });
      expect((await deleteMe(cookie, { password: PASSWORD })).json()).toMatchObject(refused);
      expect(
        (await deleteMe(cookie, { password: PASSWORD, twoFactorCode: 'wrong-codes' })).json(),
      ).toMatchObject(refused);

      const withApp = await requestChange(cookie, 'annie.easley@example.com', {
        password: PASSWORD,
        twoFactorCode: totpFromUri(totpURI),
      });
      expect(withApp.statusCode).toBe(200);

      // A wrong password must not spend the backup code sent with it.
      await deleteMe(cookie, { password: WRONG_PASSWORD, twoFactorCode: backupCode });
      const withBackup = await deleteMe(cookie, { password: PASSWORD, twoFactorCode: backupCode });
      expect(withBackup.statusCode).toBe(200);
      expect(await findUser(email)).toBeUndefined();
    });
  });

  describe('deleting the account', () => {
    it('removes the user, its sessions and its photo, and says so by email', async () => {
      const { email, cookie } = await join('hedy');
      const user = await findUser(email);
      const signed = await request('POST', '/v1/users/me/image/upload', cookie, {
        contentType: 'image/png',
        contentLength: PNG_HEX.length / 2,
      });
      const { key } = imageUploadSchema.parse(signed.json());
      const storage = api.app.get(StorageDisk);
      await storage.put(key, Buffer.from(PNG_HEX, 'hex'), { contentType: 'image/png' });
      await request('PUT', '/v1/users/me/image', cookie, { key });

      expect((await deleteMe(cookie, { password: WRONG_PASSWORD })).statusCode).toBe(400);
      expect(await findUser(email)).toBeDefined();

      expect((await deleteMe(cookie, { password: PASSWORD })).json()).toMatchObject({ email });

      expect(await findUser(email)).toBeUndefined();
      expect(await db.$count(sessions, eq(sessions.userId, user?.id ?? ''))).toBe(0);
      expect(await storage.exists(key)).toBe(false);
      expect((await request('GET', '/v1/users/me', cookie)).statusCode).toBe(401);
      await api.settle();
      expect(send).toHaveBeenLastCalledWith(
        expect.objectContaining({
          to: email,
          subject: `Your ${enCommon.appName} account was deleted`,
        }),
      );
    });

    it('keeps the only admin until someone else is one', async () => {
      const admin = await join('margaret');
      const other = await join('evelyn');
      const setAdmin = (email: string, banned: boolean) =>
        db.update(users).set({ role: 'admin', banned }).where(eq(users.email, email));
      await setAdmin(admin.email, false);

      const refused = await deleteMe(admin.cookie, { password: PASSWORD });
      expect(refused.statusCode).toBe(409);
      expect(refused.json()).toMatchObject({ errorCode: ERROR_CODES.LAST_ADMIN });

      await setAdmin(other.email, true);
      expect((await deleteMe(admin.cookie, { password: PASSWORD })).statusCode).toBe(409);

      await setAdmin(other.email, false);
      expect((await deleteMe(admin.cookie, { password: PASSWORD })).statusCode).toBe(200);
    });
  });
});

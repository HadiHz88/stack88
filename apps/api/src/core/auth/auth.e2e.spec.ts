import { getDrizzleToken } from '@nestjs/drizzle';
import { Mailer } from '@nestjs/mail';
import { eq } from 'drizzle-orm';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import enCommon from '@stack88/i18n/locales/en/common.json' with { type: 'json' };
import { TWO_FACTOR_CHALLENGE, userSchema } from '@stack88/schemas';

import type { DrizzleDb } from '../../database/database.types.js';
import { sessions } from '../../database/schema/index.js';
import { AUTH_APP_NAME } from '../../lib/better-auth/better-auth.constants.js';
import { createInMemoryTestApp } from '../../test/test-app.factory.js';
import type { TestApp, TestUser } from '../../test/test-app.types.js';
import { lastMailedCode, sessionCookie, signUp, totpFromUri } from '../../test/test-auth.utils.js';
import {
  DESKTOP_ORIGIN,
  MOBILE_ORIGIN,
  SESSION_COOKIE_PATTERN,
  WEB_JSON_HEADERS,
} from '../../test/test.constants.js';

const ada: TestUser = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  password: 'super-secure-password',
};

describe('Auth (e2e)', () => {
  let api: TestApp;
  let adaCookie = '';

  const post = (url: string, payload: unknown, headers: Record<string, string> = {}) =>
    api.adapter.inject({
      method: 'POST',
      url,
      headers: { ...WEB_JSON_HEADERS, ...headers },
      payload: JSON.stringify(payload),
    });

  const spyOnMail = () => vi.spyOn(api.app.get(Mailer), 'send');

  beforeAll(async () => {
    api = await createInMemoryTestApp();
    return api.close;
  });

  beforeAll(async () => {
    adaCookie = await signUp(api.adapter, ada);
  });

  it('publishes the sign-in methods it offers and turns the others off', async () => {
    const config = await api.adapter.inject({ method: 'GET', url: '/v1/auth/config' });
    expect(config.statusCode).toBe(200);
    expect(config.json()).toEqual({
      methods: ['password', 'email-code', 'passkey', 'two-factor'],
      socialProviders: [],
      emailVerification: 'optional',
    });

    const magicLink = await post('/api/auth/sign-in/magic-link', { email: ada.email });
    expect(magicLink.statusCode).toBe(404);
    const google = await post('/api/auth/sign-in/social', { provider: 'google' });
    expect(google.statusCode).toBe(404);
  });

  it('takes the form a provider posts from its own site, and carries on without it', async () => {
    const response = await api.adapter.inject({
      method: 'POST',
      url: '/api/auth/callback/apple',
      headers: {
        'content-type': 'application/x-www-form-urlencoded',
        origin: 'https://appleid.apple.com',
        'sec-fetch-site': 'cross-site',
        'sec-fetch-mode': 'navigate',
      },
      payload: 'code=a-code&state=a-state',
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers['location']).toBe(
      'http://localhost:3000/api/auth/callback/apple?code=a-code&state=a-state',
    );
  });

  it('records the address the connection came from, not one the client claims', async () => {
    const signIn = await post(
      '/api/auth/sign-in/email',
      { email: ada.email, password: ada.password },
      { 'x-forwarded-for': '203.0.113.9', 'x-auth-client-ip': '198.51.100.7' },
    );
    const { token } = signIn.json<{ token: string }>();

    const db = api.app.get<DrizzleDb>(getDrizzleToken());
    const [session] = await db
      .select({ ipAddress: sessions.ipAddress })
      .from(sessions)
      .where(eq(sessions.token, token));

    expect(signIn.statusCode).toBe(200);
    expect(session?.ipAddress).toBe('127.0.0.1');
  });

  it('keeps every new name within what the user schema accepts', async () => {
    const blank = await post('/api/auth/sign-up/email', {
      name: '   ',
      email: 'blank-name@example.com',
      password: 'orbital-mechanics-password',
    });
    const long = await post('/api/auth/sign-up/email', {
      name: 'a'.repeat(121),
      email: 'long-name@example.com',
      password: 'fortran-routines-password',
    });
    const me = await api.adapter.inject({
      method: 'GET',
      url: '/v1/users/me',
      headers: { cookie: sessionCookie(blank.headers['set-cookie']) },
    });

    expect(blank.statusCode).toBe(200);
    expect(userSchema.parse(me.json()).name).toBe('blank-name');
    expect(long.statusCode).toBe(400);
  });

  it('signs the mobile app in from its trusted URL scheme', async () => {
    const signIn = await api.adapter.inject({
      method: 'POST',
      url: '/api/auth/sign-in/email',
      headers: { 'content-type': 'application/json', 'expo-origin': MOBILE_ORIGIN },
      payload: JSON.stringify({ email: ada.email, password: ada.password }),
    });

    expect(signIn.statusCode).toBe(200);
    expect(sessionCookie(signIn.headers['set-cookie'])).toMatch(SESSION_COOKIE_PATTERN);
  });

  it('authenticates the desktop app with a bearer token issued to its Tauri origin', async () => {
    const preflight = await api.adapter.inject({
      method: 'OPTIONS',
      url: '/v1/users/me',
      headers: {
        origin: DESKTOP_ORIGIN,
        'access-control-request-method': 'GET',
        'access-control-request-headers': 'authorization',
      },
    });
    expect(preflight.headers['access-control-allow-origin']).toBe(DESKTOP_ORIGIN);

    const signIn = await post(
      '/api/auth/sign-in/email',
      { email: ada.email, password: ada.password },
      { origin: DESKTOP_ORIGIN },
    );
    expect(signIn.statusCode).toBe(200);
    expect(signIn.headers['access-control-expose-headers']).toContain('set-auth-token');
    const token = signIn.headers['set-auth-token'];
    expect(token).toEqual(expect.any(String));

    const me = await api.adapter.inject({
      method: 'GET',
      url: '/v1/users/me',
      headers: { origin: DESKTOP_ORIGIN, authorization: `Bearer ${String(token)}` },
    });
    expect(me.statusCode).toBe(200);
    expect(userSchema.parse(me.json()).email).toBe(ada.email);
  });

  it('mails a code on sign-up and verifies the email with it', async () => {
    const send = spyOnMail();
    const email = 'grace@example.com';

    const signUpResponse = await post('/api/auth/sign-up/email', {
      name: 'Grace Hopper',
      email,
      password: 'another-secure-password',
    });
    expect(signUpResponse.statusCode).toBe(200);
    expect(signUpResponse.json<{ user: { emailVerified: boolean } }>().user.emailVerified).toBe(
      false,
    );
    await api.settle();
    expect(send).toHaveBeenLastCalledWith(
      expect.objectContaining({ to: email, subject: `Confirm your ${enCommon.appName} email` }),
    );

    const verified = await post('/api/auth/email-otp/verify-email', {
      email,
      otp: lastMailedCode(send),
    });
    expect(verified.statusCode).toBe(200);
    expect(verified.json<{ user: { emailVerified: boolean } }>().user.emailVerified).toBe(true);
  });

  it('signs in with a mailed one-time code, and mails nothing to an unknown address', async () => {
    const email = 'mary@example.com';
    await signUp(api.adapter, { name: 'Mary Jackson', email, password: 'wind-tunnel-password' });
    await api.settle();
    const send = spyOnMail();

    const unknown = await post('/api/auth/email-otp/send-verification-otp', {
      email: 'nobody@example.com',
      type: 'sign-in',
    });
    expect(unknown.statusCode).toBe(200);
    await api.settle();
    expect(send).not.toHaveBeenCalled();

    const sent = await post('/api/auth/email-otp/send-verification-otp', {
      email,
      type: 'sign-in',
    });
    expect(sent.statusCode).toBe(200);
    await api.settle();

    const wrong = await post('/api/auth/sign-in/email-otp', { email, otp: '000000' });
    expect(wrong.statusCode).toBe(400);

    const signIn = await post('/api/auth/sign-in/email-otp', {
      email,
      otp: lastMailedCode(send),
    });
    expect(signIn.statusCode).toBe(200);
    expect(sessionCookie(signIn.headers['set-cookie'])).toMatch(SESSION_COOKIE_PATTERN);
  });

  it('offers passkey registration bound to the web origin', async () => {
    const options = await api.adapter.inject({
      method: 'GET',
      url: '/api/auth/passkey/generate-register-options',
      headers: { ...WEB_JSON_HEADERS, cookie: adaCookie },
    });

    expect(options.statusCode).toBe(200);
    expect(options.json<{ rp: { id: string; name: string } }>().rp).toEqual({
      id: 'localhost',
      name: AUTH_APP_NAME,
    });
  });

  describe('with two-step verification on', () => {
    const enrol = async (user: TestUser) => {
      const cookie = await signUp(api.adapter, user);
      const enable = await post(
        '/api/auth/two-factor/enable',
        { password: user.password },
        { cookie },
      );
      const { totpURI, backupCodes } = enable.json<{ totpURI: string; backupCodes: string[] }>();
      const activate = await post(
        '/api/auth/two-factor/verify-totp',
        { code: totpFromUri(totpURI) },
        { cookie },
      );
      expect(activate.statusCode).toBe(200);
      await api.settle();

      return { cookie: sessionCookie(activate.headers['set-cookie']), totpURI, backupCodes };
    };

    const mailCode = async (email: string, type: 'sign-in' | 'email-verification') => {
      const send = spyOnMail();
      await post('/api/auth/email-otp/send-verification-otp', { email, type });
      await api.settle();
      return lastMailedCode(send);
    };

    const verifyEmail = async (email: string, headers: Record<string, string> = {}) =>
      post(
        '/api/auth/email-otp/verify-email',
        { email, otp: await mailCode(email, 'email-verification') },
        headers,
      );

    const signInWithCode = async (email: string, headers: Record<string, string> = {}) =>
      post(
        '/api/auth/sign-in/email-otp',
        { email, otp: await mailCode(email, 'sign-in') },
        headers,
      );

    const activeSession = async (cookie: string) => {
      const response = await api.adapter.inject({
        method: 'GET',
        url: '/api/auth/get-session',
        headers: { ...WEB_JSON_HEADERS, cookie },
      });
      return response.json<unknown>();
    };

    const challenge = { twoFactorRedirect: true, twoFactorMethods: ['totp'] };

    it('asks for the app or a backup code after a password, and mails no second code', async () => {
      const katherine: TestUser = {
        name: 'Katherine Johnson',
        email: 'katherine@example.com',
        password: 'orbital-mechanics-password',
      };
      const { backupCodes } = await enrol(katherine);

      const signIn = await post('/api/auth/sign-in/email', {
        email: katherine.email,
        password: katherine.password,
      });
      expect(signIn.json()).toEqual(challenge);
      const pending = sessionCookie(signIn.headers['set-cookie']);
      expect(pending).not.toMatch(SESSION_COOKIE_PATTERN);

      const send = spyOnMail();
      send.mockClear();
      const mailed = await post('/api/auth/two-factor/send-otp', {}, { cookie: pending });
      await api.settle();
      expect(mailed.statusCode).toBe(400);
      expect(send).not.toHaveBeenCalled();

      const backup = await post(
        '/api/auth/two-factor/verify-backup-code',
        { code: backupCodes[0] },
        { cookie: pending },
      );
      expect(backup.statusCode).toBe(200);
      expect(sessionCookie(backup.headers['set-cookie'])).toMatch(SESSION_COOKIE_PATTERN);
    });

    it('asks after a mailed code too, and lets the app or a backup code finish', async () => {
      const dorothy: TestUser = {
        name: 'Dorothy Vaughan',
        email: 'dorothy@example.com',
        password: 'fortran-compiler-password',
      };
      const { cookie, totpURI, backupCodes } = await enrol(dorothy);
      expect((await verifyEmail(dorothy.email, { cookie })).statusCode).toBe(200);

      const first = await signInWithCode(dorothy.email);
      expect(first.json()).toEqual(challenge);
      const pending = sessionCookie(first.headers['set-cookie']);
      expect(await activeSession(pending)).toBeNull();

      const withApp = await post(
        '/api/auth/two-factor/verify-totp',
        { code: totpFromUri(totpURI), trustDevice: true },
        { cookie: pending },
      );
      expect(withApp.statusCode).toBe(200);
      const trusted = sessionCookie(withApp.headers['set-cookie']);
      expect(await activeSession(trusted)).toMatchObject({ user: { email: dorothy.email } });

      const second = await signInWithCode(dorothy.email);
      const withBackup = await post(
        '/api/auth/two-factor/verify-backup-code',
        { code: backupCodes[0] },
        { cookie: sessionCookie(second.headers['set-cookie']) },
      );
      expect(withBackup.statusCode).toBe(200);

      const onTrustedDevice = await signInWithCode(dorothy.email, { cookie: trusted });
      expect(onTrustedDevice.json()).toMatchObject({ user: { email: dorothy.email } });
    });

    it('asks after confirming an address signed out, not while signed in', async () => {
      const annie: TestUser = {
        name: 'Annie Easley',
        email: 'annie@example.com',
        password: 'centaur-rocket-password',
      };
      const { cookie } = await enrol(annie);

      const signedIn = await verifyEmail(annie.email, { cookie });
      expect(signedIn.json()).toMatchObject({ user: { emailVerified: true } });
      expect(await activeSession(sessionCookie(signedIn.headers['set-cookie']))).toMatchObject({
        user: { email: annie.email },
      });

      const joan: TestUser = {
        name: 'Joan Clarke',
        email: 'joan@example.com',
        password: 'hut-eight-password',
      };
      await enrol(joan);

      const signedOut = await verifyEmail(joan.email);
      expect(signedOut.json()).toEqual(challenge);
      expect(sessionCookie(signedOut.headers['set-cookie'])).not.toMatch(SESSION_COOKIE_PATTERN);

      const alreadyVerified = await verifyEmail(annie.email);
      expect(alreadyVerified.json()).toMatchObject({ token: null });
      expect(sessionCookie(alreadyVerified.headers['set-cookie'])).not.toMatch(
        SESSION_COOKIE_PATTERN,
      );
    });

    it('still asks after a password reset, and a backup code gets the person back in', async () => {
      const evelyn: TestUser = {
        name: 'Evelyn Boyd',
        email: 'evelyn@example.com',
        password: 'forgotten-password',
      };
      const { backupCodes } = await enrol(evelyn);

      const send = spyOnMail();
      await post('/api/auth/email-otp/request-password-reset', { email: evelyn.email });
      await api.settle();
      const reset = await post('/api/auth/email-otp/reset-password', {
        email: evelyn.email,
        otp: lastMailedCode(send),
        password: 'a-brand-new-password',
      });
      expect(reset.statusCode).toBe(200);
      expect(sessionCookie(reset.headers['set-cookie'])).not.toMatch(SESSION_COOKIE_PATTERN);

      const signIn = await post('/api/auth/sign-in/email', {
        email: evelyn.email,
        password: 'a-brand-new-password',
      });
      expect(signIn.json()).toEqual(challenge);

      const backup = await post(
        '/api/auth/two-factor/verify-backup-code',
        { code: backupCodes[0] },
        { cookie: sessionCookie(signIn.headers['set-cookie']) },
      );
      expect(backup.statusCode).toBe(200);
    });

    it('lets the desktop app finish without cookies', async () => {
      const mae: TestUser = {
        name: 'Mae Jemison',
        email: 'mae@example.com',
        password: 'endeavour-orbiter-password',
      };
      const { cookie, totpURI } = await enrol(mae);
      await verifyEmail(mae.email, { cookie });

      const signIn = await signInWithCode(mae.email, { origin: DESKTOP_ORIGIN });
      expect(signIn.headers['access-control-expose-headers']).toContain(
        TWO_FACTOR_CHALLENGE.RESPONSE_HEADER,
      );
      const pending = String(signIn.headers[TWO_FACTOR_CHALLENGE.RESPONSE_HEADER]);

      const verified = await post(
        '/api/auth/two-factor/verify-totp',
        { code: totpFromUri(totpURI) },
        { origin: DESKTOP_ORIGIN, [TWO_FACTOR_CHALLENGE.REQUEST_HEADER]: pending },
      );
      expect(verified.statusCode).toBe(200);

      const me = await api.adapter.inject({
        method: 'GET',
        url: '/v1/users/me',
        headers: {
          origin: DESKTOP_ORIGIN,
          authorization: `Bearer ${String(verified.headers['set-auth-token'])}`,
        },
      });
      expect(me.statusCode).toBe(200);
    });
  });
});

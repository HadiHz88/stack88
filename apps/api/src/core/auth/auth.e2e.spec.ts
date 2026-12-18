import { createHmac } from 'node:crypto';
import { getDrizzleToken } from '@nestjs/drizzle';
import { Mailer, type MailSendOptions } from '@nestjs/mail';
import { eq } from 'drizzle-orm';
import { beforeAll, describe, expect, it, vi, type MockInstance } from 'vitest';

import { userSchema } from '@stack88/schemas';

import type { DrizzleDb } from '../../database/database.types.js';
import { sessions } from '../../database/schema/index.js';
import { createInMemoryTestApp } from '../../test/test-app.factory.js';
import type { TestApp, TestUser } from '../../test/test-app.types.js';
import { sessionCookie, signUp } from '../../test/test-auth.utils.js';
import {
  DESKTOP_ORIGIN,
  MOBILE_ORIGIN,
  SESSION_COOKIE_PATTERN,
  WEB_JSON_HEADERS,
} from '../../test/test.constants.js';

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

const ada: TestUser = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  password: 'super-secure-password',
};

// RFC 6238 with the authenticator-app defaults better-auth uses (SHA-1, 30 s, 6 digits).
function totpFromUri(uri: string): string {
  const secret = new URL(uri).searchParams.get('secret') ?? '';
  const bits = secret
    .replace(/=+$/, '')
    .split('')
    .map((char) => BASE32_ALPHABET.indexOf(char).toString(2).padStart(5, '0'))
    .join('');
  const key = Buffer.from((bits.match(/.{8}/g) ?? []).map((byte) => Number.parseInt(byte, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000)));
  const digest = createHmac('sha1', key).update(counter).digest();
  const offset = (digest.at(-1) ?? 0) & 0xf;
  const code = (digest.readUInt32BE(offset) & 0x7fffffff) % 1_000_000;
  return code.toString().padStart(6, '0');
}

function lastMailedCode(send: MockInstance): string {
  const [message] = (send.mock.lastCall ?? []) as [MailSendOptions?];
  return /\b(\d{6})\b/.exec(String(message?.text))?.[1] ?? '';
}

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
      emailVerification: 'optional',
    });

    const magicLink = await post('/api/auth/sign-in/magic-link', { email: ada.email });
    expect(magicLink.statusCode).toBe(404);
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
      expect.objectContaining({ to: email, subject: 'Confirm your stack88 email' }),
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
      name: 'stack88',
    });
  });

  it('asks for the second factor once an authenticator app is on, by backup or mailed code', async () => {
    const katherine: TestUser = {
      name: 'Katherine Johnson',
      email: 'katherine@example.com',
      password: 'orbital-mechanics-password',
    };
    const cookie = await signUp(api.adapter, katherine);
    const signInWithPassword = () =>
      post('/api/auth/sign-in/email', { email: katherine.email, password: katherine.password });

    const enable = await post(
      '/api/auth/two-factor/enable',
      { password: katherine.password },
      {
        cookie,
      },
    );
    expect(enable.statusCode).toBe(200);
    const { totpURI, backupCodes } = enable.json<{ totpURI: string; backupCodes: string[] }>();
    expect(backupCodes.length).toBeGreaterThan(0);

    const activate = await post(
      '/api/auth/two-factor/verify-totp',
      { code: totpFromUri(totpURI) },
      { cookie },
    );
    expect(activate.statusCode).toBe(200);

    const firstSignIn = await signInWithPassword();
    expect(firstSignIn.statusCode).toBe(200);
    expect(firstSignIn.json()).toEqual({
      twoFactorRedirect: true,
      twoFactorMethods: ['totp', 'otp'],
    });
    const firstChallenge = sessionCookie(firstSignIn.headers['set-cookie']);
    expect(firstChallenge).not.toMatch(SESSION_COOKIE_PATTERN);

    const backup = await post(
      '/api/auth/two-factor/verify-backup-code',
      { code: backupCodes[0] },
      { cookie: firstChallenge },
    );
    expect(backup.statusCode).toBe(200);
    expect(sessionCookie(backup.headers['set-cookie'])).toMatch(SESSION_COOKIE_PATTERN);

    const send = spyOnMail();
    const secondChallenge = sessionCookie((await signInWithPassword()).headers['set-cookie']);
    const sent = await post('/api/auth/two-factor/send-otp', {}, { cookie: secondChallenge });
    expect(sent.statusCode).toBe(200);
    await api.settle();
    expect(send).toHaveBeenLastCalledWith(
      expect.objectContaining({ to: katherine.email, subject: 'Your stack88 verification code' }),
    );

    const mailed = await post(
      '/api/auth/two-factor/verify-otp',
      { code: lastMailedCode(send) },
      { cookie: secondChallenge },
    );
    expect(mailed.statusCode).toBe(200);
    expect(sessionCookie(mailed.headers['set-cookie'])).toMatch(SESSION_COOKIE_PATTERN);
  });
});

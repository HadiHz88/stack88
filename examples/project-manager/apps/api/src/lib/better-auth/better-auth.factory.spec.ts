import { resolve } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import { TWO_FACTOR_CHALLENGE } from '@project-manager/schemas';

import type { DrizzleDb } from '../../database/database.types.js';
import { relations } from '../../database/relations.js';
import { users } from '../../database/schema/index.js';
import { createAuth } from './better-auth.factory.js';

const WEB_ORIGIN = 'http://localhost:5174';

// A passwordless deployment: AUTH_METHODS=email-code,magic-link.
describe('createAuth without passwords', () => {
  const mail = {
    sendResetPassword: vi.fn<() => Promise<void>>(async () => {}),
    sendOneTimeCode: vi.fn<(input: { code: string }) => Promise<void>>(async () => {}),
    sendMagicLink: vi.fn<(input: { url: string }) => Promise<void>>(async () => {}),
  };
  let pglite: PGlite;
  let auth: ReturnType<typeof createAuth>;
  let db: DrizzleDb;

  const call = (path: string, init: RequestInit = {}) =>
    auth.handler(
      new Request(`http://localhost:3000/api/auth${path}`, {
        ...init,
        headers: { 'content-type': 'application/json', origin: WEB_ORIGIN },
      }),
    );
  const post = (path: string, body: unknown) =>
    call(path, { method: 'POST', body: JSON.stringify(body) });

  beforeAll(async () => {
    pglite = new PGlite();
    const pgliteDb = drizzle({ client: pglite, relations });
    await migrate(pgliteDb, { migrationsFolder: resolve(import.meta.dirname, '../../../drizzle') });

    // PGlite stands in for node-postgres; the adapter only builds queries, which both run alike.
    db = pgliteDb as unknown as DrizzleDb;
    auth = createAuth({
      db,
      mail,
      describeRoutes: false,
      secret: 'test-secret-with-at-least-32-characters-0000',
      baseURL: 'http://localhost:3000',
      trustedOrigins: [WEB_ORIGIN],
      methods: ['email-code', 'magic-link'],
      emailVerification: 'optional',
      socialProviders: {},
      passkey: { rpID: 'localhost', origins: [WEB_ORIGIN] },
    });
  }, 30_000);

  afterAll(async () => {
    await pglite.close();
  });

  it('answers 404 on the routes of every method left out', async () => {
    const password = await post('/sign-up/email', {
      name: 'Ada',
      email: 'ada@example.com',
      password: 'a-secure-password',
    });
    const passkey = await call('/passkey/generate-authenticate-options');
    const twoFactor = await post('/two-factor/enable', { password: 'a-secure-password' });

    expect([password.status, passkey.status, twoFactor.status]).toEqual([404, 404, 404]);
  });

  it('signs a new person up with a mailed code and the name they gave', async () => {
    await post('/email-otp/send-verification-otp', { email: 'lin@example.com', type: 'sign-in' });
    const code = mail.sendOneTimeCode.mock.lastCall?.[0].code;

    const signIn = await post('/sign-in/email-otp', {
      email: 'lin@example.com',
      otp: code,
      name: 'Lin Yu',
    });

    expect(signIn.status).toBe(200);
    expect(await signIn.json()).toMatchObject({
      user: { email: 'lin@example.com', name: 'Lin Yu', emailVerified: true },
    });
  });

  it('names a person who signs up with a mailed code and no name after their email', async () => {
    await post('/email-otp/send-verification-otp', { email: 'kofi@example.com', type: 'sign-in' });
    const code = mail.sendOneTimeCode.mock.lastCall?.[0].code;

    const signIn = await post('/sign-in/email-otp', { email: 'kofi@example.com', otp: code });

    expect(signIn.status).toBe(200);
    expect(await signIn.json()).toMatchObject({ user: { name: 'kofi' } });
  });

  it('signs a new person up with a magic link that works once', async () => {
    const sent = await post('/sign-in/magic-link', {
      email: 'noor@example.com',
      name: 'Noor Haddad',
      callbackURL: `${WEB_ORIGIN}/`,
      errorCallbackURL: `${WEB_ORIGIN}/sign-in/link`,
    });
    expect(sent.status).toBe(200);
    const url = new URL(mail.sendMagicLink.mock.lastCall?.[0].url ?? '');

    const verify = await call(`${url.pathname.replace('/api/auth', '')}${url.search}`);
    expect(verify.status).toBe(302);
    expect(verify.headers.get('location')).toBe(`${WEB_ORIGIN}/`);
    expect(verify.headers.get('set-cookie')).toMatch(/better-auth\.session_token=[^;]/);

    const reused = await call(`${url.pathname.replace('/api/auth', '')}${url.search}`);
    expect(reused.headers.get('location')).toMatch(
      /^http:\/\/localhost:5174\/sign-in\/link\?error=/,
    );
  });
  it('sends a magic link on to the second step when the account has one', async () => {
    const email = 'noor@example.com';
    await db.update(users).set({ twoFactorEnabled: true }).where(eq(users.email, email));
    await post('/sign-in/magic-link', {
      email,
      callbackURL: `${WEB_ORIGIN}/settings`,
      errorCallbackURL: `${WEB_ORIGIN}/sign-in/link?redirect=%2Fsettings`,
    });
    const url = new URL(mail.sendMagicLink.mock.lastCall?.[0].url ?? '');

    const verify = await call(`${url.pathname.replace('/api/auth', '')}${url.search}`);

    expect(verify.status).toBe(302);
    expect(verify.headers.get('location')).toBe(
      `${WEB_ORIGIN}/sign-in/link?redirect=%2Fsettings&error=${TWO_FACTOR_CHALLENGE.REDIRECT_ERROR}`,
    );
    expect(verify.headers.get('set-cookie')).toMatch(/better-auth\.two_factor=[^;]/);
    const cookie = verify.headers
      .getSetCookie()
      .map((value) => value.split(';')[0])
      .join('; ');
    const session = await auth.handler(
      new Request('http://localhost:3000/api/auth/get-session', { headers: { cookie } }),
    );
    expect(await session.json()).toBeNull();
  });
});

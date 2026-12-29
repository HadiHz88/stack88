import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import type { DrizzleDb } from '../../database/database.types.js';
import { relations } from '../../database/relations.js';
import { AUTH_BREACHED_PASSWORD_ERROR } from './better-auth.constants.js';
import { createAuth } from './better-auth.factory.js';

const WEB_ORIGIN = 'http://localhost:5174';
const BREACHED_PASSWORD = 'a-leaked-password';
const SAFE_PASSWORD = 'a-secure-password';

function breachedList(): Response {
  const hash = createHash('sha1').update(BREACHED_PASSWORD).digest('hex').toUpperCase();
  return new Response(`${hash.slice(5)}:42`);
}

describe('breached passwords', () => {
  let pglite: PGlite;
  let auth: ReturnType<typeof createAuth>;

  const post = (path: string, body: unknown, cookie = '') =>
    auth.handler(
      new Request(`http://localhost:3000/api/auth${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: WEB_ORIGIN, cookie },
        body: JSON.stringify(body),
      }),
    );
  const signUp = (email: string, password: string) =>
    post('/sign-up/email', { name: 'Ada', email, password });

  beforeAll(async () => {
    pglite = new PGlite();
    const db = drizzle({ client: pglite, relations });
    await migrate(db, { migrationsFolder: resolve(import.meta.dirname, '../../../drizzle') });

    auth = createAuth({
      // PGlite stands in for node-postgres; the adapter only builds queries, which both run alike.
      db: db as unknown as DrizzleDb,
      describeRoutes: false,
      refuseBreachedPasswords: true,
      secret: 'test-secret-with-at-least-32-characters-0000',
      baseURL: 'http://localhost:3000',
      trustedOrigins: [WEB_ORIGIN],
      methods: ['password'],
      emailVerification: 'off',
      socialProviders: {},
      passkey: { rpID: 'localhost', origins: [WEB_ORIGIN] },
    });
  }, 30_000);

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  afterAll(async () => {
    await pglite.close();
  });

  it('refuses one at sign-up, sending only the start of its hash', async () => {
    const fetch = vi.fn<(url: string | URL) => Promise<Response>>(() =>
      Promise.resolve(breachedList()),
    );
    vi.stubGlobal('fetch', fetch);

    const refused = await signUp('ada@example.com', BREACHED_PASSWORD);
    const accepted = await signUp('ada@example.com', SAFE_PASSWORD);

    expect(refused.status).toBe(400);
    expect(await refused.json()).toMatchObject({ code: AUTH_BREACHED_PASSWORD_ERROR });
    expect(accepted.status).toBe(200);
    expect(String(fetch.mock.calls[0]?.[0])).toMatch(/\/range\/[0-9A-F]{5}$/);
  });

  it('refuses one when a password is changed or reset', async () => {
    vi.stubGlobal('fetch', () => Promise.resolve(breachedList()));
    const signedUp = await signUp('lin@example.com', SAFE_PASSWORD);
    const cookie = signedUp.headers
      .getSetCookie()
      .map((value) => value.split(';')[0])
      .join('; ');

    const responses = await Promise.all([
      post(
        '/change-password',
        { currentPassword: SAFE_PASSWORD, newPassword: BREACHED_PASSWORD },
        cookie,
      ),
      post('/reset-password', { newPassword: BREACHED_PASSWORD, token: 'any' }),
      post('/email-otp/reset-password', {
        email: 'lin@example.com',
        otp: '000000',
        password: BREACHED_PASSWORD,
      }),
    ]);

    for (const response of responses) {
      expect(await response.json()).toMatchObject({ code: AUTH_BREACHED_PASSWORD_ERROR });
    }
  });

  it.each([
    ['is down', () => Promise.reject(new TypeError('fetch failed'))],
    ['does not answer', () => new Promise<Response>(() => {})],
  ])('lets people sign up when the service %s', async (state, fetch) => {
    vi.stubGlobal('fetch', fetch);

    const response = await signUp(`${state.replaceAll(' ', '-')}@example.com`, SAFE_PASSWORD);

    expect(response.status).toBe(200);
  });
});

import { generateKeyPairSync, sign } from 'node:crypto';
import { resolve } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { TWO_FACTOR_CHALLENGE } from '@stack88/schemas';

import type { DrizzleDb } from '../../database/database.types.js';
import { relations } from '../../database/relations.js';
import { accounts, users } from '../../database/schema/index.js';
import { createAuth } from './better-auth.factory.js';

const WEB_ORIGIN = 'http://localhost:5174';
const API_AUTH = 'http://localhost:3000/api/auth';
const PASSWORD = 'a-secure-password';

type Person = { id: number; email: string; name?: string | null; verified?: boolean };

const GOOGLE_KEY_ID = 'test-key';
const googleKeys = generateKeyPairSync('rsa', { modulusLength: 2048 });

const cookiesOf = (response: Response) =>
  response.headers
    .getSetCookie()
    .map((value) => value.split(';')[0])
    .join('; ');

describe('signing in with Google and GitHub', () => {
  const mail = {
    sendResetPassword: vi.fn<(input: { url: string }) => Promise<void>>(async () => {}),
    sendOneTimeCode: vi.fn<() => Promise<void>>(async () => {}),
    sendMagicLink: vi.fn<() => Promise<void>>(async () => {}),
  };
  let pglite: PGlite;
  let auth: ReturnType<typeof createAuth>;
  let db: DrizzleDb;
  let person: Person;

  const call = (path: string, init: RequestInit & { cookie?: string } = {}) =>
    auth.handler(
      new Request(`${API_AUTH}${path}`, {
        ...init,
        headers: {
          'content-type': 'application/json',
          origin: WEB_ORIGIN,
          ...(init.cookie ? { cookie: init.cookie } : {}),
        },
      }),
    );
  const post = (path: string, body: unknown, cookie?: string) =>
    call(path, { method: 'POST', body: JSON.stringify(body), ...(cookie ? { cookie } : {}) });

  // Stands in for both services: the token exchange, then GitHub's two profile routes. Google's
  // profile is the ID token itself.
  const provider = (input: string | URL | Request) => {
    const url = input instanceof Request ? input.url : String(input);
    const { id, email, name = 'Ada Lovelace', verified = true } = person;
    const answers: Record<string, unknown> = {
      'https://github.com/login/oauth/access_token': { access_token: 'gh-token' },
      'https://api.github.com/user': {
        id,
        email,
        name,
        login: 'ada',
        avatar_url: 'https://avatars.githubusercontent.com/u/1',
      },
      'https://api.github.com/user/emails': [{ email, primary: true, verified }],
      'https://www.googleapis.com/oauth2/v3/certs': {
        keys: [
          { ...googleKeys.publicKey.export({ format: 'jwk' }), kid: GOOGLE_KEY_ID, alg: 'RS256' },
        ],
      },
      'https://oauth2.googleapis.com/token': {
        access_token: 'g-token',
        id_token: googleIdToken(person),
      },
    };

    return url in answers
      ? Promise.resolve(Response.json(answers[url]))
      : Promise.reject(new Error(`Unexpected request to ${url}`));
  };

  const googleIdToken = ({ id, email, name = 'Ada Lovelace', verified = true }: Person) => {
    const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url');
    const now = Math.floor(Date.now() / 1000);
    const claims = {
      iss: 'https://accounts.google.com',
      aud: 'google-id',
      iat: now,
      exp: now + 600,
      sub: String(id),
      email,
      name,
      email_verified: verified,
    };
    const unsigned = `${encode({ alg: 'RS256', kid: GOOGLE_KEY_ID })}.${encode(claims)}`;
    const signature = sign('sha256', Buffer.from(unsigned), googleKeys.privateKey);

    return `${unsigned}.${signature.toString('base64url')}`;
  };

  const signIn = async (name: 'google' | 'github', as: Person, cookie = '') => {
    person = as;
    const start = await post(
      '/sign-in/social',
      {
        provider: name,
        callbackURL: `${WEB_ORIGIN}/settings`,
        errorCallbackURL: `${WEB_ORIGIN}/sign-in?redirect=%2Fsettings`,
      },
      cookie,
    );
    const { url } = (await start.json()) as { url: string };
    const state = new URL(url).searchParams.get('state') ?? '';

    return call(`/callback/${name}?code=code&state=${encodeURIComponent(state)}`, {
      cookie: [cookiesOf(start), cookie].filter(Boolean).join('; '),
    });
  };

  const sessionOf = async (response: Response): Promise<unknown> =>
    (await call('/get-session', { cookie: cookiesOf(response) })).json();

  const signUp = async (email: string, emailVerified: boolean) => {
    await post('/sign-up/email', { name: 'Ada', email, password: PASSWORD });
    const [user] = await db
      .update(users)
      .set({ emailVerified })
      .where(eq(users.email, email))
      .returning();
    return user?.id ?? '';
  };

  const providersOf = async (userId: string) =>
    (await db.select().from(accounts).where(eq(accounts.userId, userId)))
      .map(({ providerId }) => providerId)
      .toSorted();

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
      methods: ['password', 'two-factor'],
      emailVerification: 'optional',
      socialProviders: {
        google: { clientId: 'google-id', clientSecret: 'google-secret' },
        github: { clientId: 'github-id', clientSecret: 'github-secret' },
      },
      passkey: { rpID: 'localhost', origins: [WEB_ORIGIN] },
    });
  }, 30_000);

  beforeEach(() => {
    vi.stubGlobal('fetch', provider);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  afterAll(async () => {
    await pglite.close();
  });

  it.each(['google', 'github'] as const)(
    'creates a confirmed account from %s, without its picture or readable tokens',
    async (name) => {
      const email = `new-${name}@example.com`;

      const response = await signIn(name, { id: 1, email });

      expect(response.status).toBe(302);
      expect(response.headers.get('location')).toBe(`${WEB_ORIGIN}/settings`);
      expect(await sessionOf(response)).toMatchObject({
        user: { email, name: 'Ada Lovelace', emailVerified: true, image: null },
      });
      const [account] = await db.select().from(accounts).where(eq(accounts.providerId, name));
      expect(account?.accessToken).toEqual(expect.any(String));
      expect(account?.accessToken).not.toMatch(/^gh?-token$/);
    },
  );

  it('fits the name to what the user schema takes', async () => {
    const long = await signIn('github', {
      id: 2,
      email: 'long@example.com',
      name: 'a'.repeat(200),
    });
    const nameless = await signIn('github', { id: 3, email: 'nameless@example.com', name: null });

    expect(await sessionOf(long)).toMatchObject({ user: { name: 'a'.repeat(120) } });
    expect(await sessionOf(nameless)).toMatchObject({ user: { name: 'ada' } });
  });

  it('refuses someone new whose address the provider has not confirmed', async () => {
    const email = 'unconfirmed@example.com';

    const response = await signIn('github', { id: 4, email, verified: false });

    expect(response.headers.get('location')).toContain(
      `${WEB_ORIGIN}/sign-in?redirect=%2Fsettings&error=provider_email_not_verified`,
    );
    expect(await db.$count(users, eq(users.email, email))).toBe(0);
  });

  it('joins an existing account only when both sides confirmed the address', async () => {
    const confirmed = await signUp('confirmed@example.com', true);
    const joined = await signIn('google', { id: 5, email: 'confirmed@example.com' });
    expect(await sessionOf(joined)).toMatchObject({ user: { id: confirmed } });
    expect(await providersOf(confirmed)).toEqual(['credential', 'google']);

    // Whoever typed this address at sign-up may not own it, and would keep their password.
    const squatted = await signUp('squatted@example.com', false);
    const unproven = await signUp('unproven@example.com', true);
    const refusals = [
      await signIn('google', { id: 6, email: 'squatted@example.com' }),
      await signIn('github', { id: 7, email: 'unproven@example.com', verified: false }),
    ];
    for (const refused of refusals) {
      expect(refused.headers.get('location')).toContain('error=account_not_linked');
      expect(await sessionOf(refused)).toBeNull();
    }
    expect(await providersOf(squatted)).toEqual(['credential']);
    expect(await providersOf(unproven)).toEqual(['credential']);
  });

  it('keeps recognising the person after they change their email here', async () => {
    const ada = { id: 8, email: 'before@example.com' };
    await signIn('google', ada);
    await db
      .update(users)
      .set({ email: 'after@example.com' })
      .where(eq(users.email, 'before@example.com'));

    const response = await signIn('google', ada);

    expect(await sessionOf(response)).toMatchObject({ user: { email: 'after@example.com' } });
  });

  it.each(['google', 'github'] as const)(
    'stops at the second step after %s when the account has one',
    async (name) => {
      const email = `two-step-${name}@example.com`;
      const userId = await signUp(email, true);
      await db.update(users).set({ twoFactorEnabled: true }).where(eq(users.id, userId));

      const response = await signIn(name, { id: 9, email });

      expect(response.status).toBe(302);
      expect(response.headers.get('location')).toBe(
        `${WEB_ORIGIN}/sign-in?redirect=%2Fsettings&error=${TWO_FACTOR_CHALLENGE.REDIRECT_ERROR}`,
      );
      expect(response.headers.get('set-cookie')).toMatch(/better-auth\.two_factor=[^;]/);
      expect(await sessionOf(response)).toBeNull();
    },
  );

  it('stops at the second step for a Google ID token too', async () => {
    const plain = { id: 12, email: 'token@example.com' };
    const guarded = { id: 13, email: 'two-step-token@example.com' };
    const withToken = (as: Person) =>
      post('/sign-in/social', { provider: 'google', idToken: { token: googleIdToken(as) } });
    const userId = await signUp(guarded.email, true);
    await db.update(users).set({ twoFactorEnabled: true }).where(eq(users.id, userId));

    expect(await sessionOf(await withToken(plain))).toMatchObject({ user: { email: plain.email } });
    const response = await withToken(guarded);

    expect(await response.json()).toMatchObject({ twoFactorRedirect: true });
    expect(await sessionOf(response)).toBeNull();
  });

  it('refuses a banned person', async () => {
    const email = 'banned@example.com';
    await signIn('github', { id: 10, email });
    await db.update(users).set({ banned: true }).where(eq(users.email, email));

    const response = await signIn('github', { id: 10, email });

    expect(response.headers.get('location')).toContain('error=BANNED_USER');
    expect(await sessionOf(response)).toBeNull();
  });

  it('lets someone without a password choose one from an emailed link', async () => {
    const email = 'no-password@example.com';
    await signIn('google', { id: 11, email });
    await post('/request-password-reset', { email, redirectTo: `${WEB_ORIGIN}/reset-password` });
    const token = new URL(mail.sendResetPassword.mock.lastCall?.[0].url ?? '').pathname
      .split('/')
      .at(-1);

    const reset = await post('/reset-password', { token, newPassword: PASSWORD });
    const withPassword = await post('/sign-in/email', { email, password: PASSWORD });

    expect([reset.status, withPassword.status]).toEqual([200, 200]);
  });
});

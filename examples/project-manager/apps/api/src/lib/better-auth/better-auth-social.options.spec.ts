import { generateKeyPairSync, sign, verify } from 'node:crypto';
import { resolve } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { TWO_FACTOR_CHALLENGE } from '@project-manager/schemas';

import type { DrizzleDb } from '../../database/database.types.js';
import { relations } from '../../database/relations.js';
import { accounts, users } from '../../database/schema/index.js';
import { createAuth } from './better-auth.factory.js';

const WEB_ORIGIN = 'http://localhost:5174';
const API_AUTH = 'http://localhost:3000/api/auth';
const PASSWORD = 'a-secure-password';

type Person = { id: number; email: string; name?: string | null; verified?: boolean };

type ProviderName = 'google' | 'apple' | 'github';

const ID_TOKEN_KEY_ID = 'test-key';
const idTokenKeys = generateKeyPairSync('rsa', { modulusLength: 2048 });
const appleKeys = generateKeyPairSync('ec', { namedCurve: 'P-256' });

const APPLE_ORIGIN = 'https://appleid.apple.com';
const ID_TOKEN_ISSUERS = {
  google: { iss: 'https://accounts.google.com', aud: 'google-id' },
  apple: { iss: APPLE_ORIGIN, aud: 'com.example.web' },
};

const cookiesOf = (response: Response) =>
  response.headers
    .getSetCookie()
    .map((value) => value.split(';')[0])
    .join('; ');

describe('signing in with Google, Apple and GitHub', () => {
  const mail = {
    sendResetPassword: vi.fn<(input: { url: string }) => Promise<void>>(async () => {}),
    sendOneTimeCode: vi.fn<() => Promise<void>>(async () => {}),
    sendMagicLink: vi.fn<() => Promise<void>>(async () => {}),
  };
  let pglite: PGlite;
  let auth: ReturnType<typeof createAuth>;
  let db: DrizzleDb;
  let person: Person;
  let appleSecret: string;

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

  // Stands in for the services: the token exchange, then GitHub's two profile routes. For Google
  // and Apple the profile is the ID token itself.
  const provider = (input: string | URL | Request, init?: RequestInit) => {
    const url = input instanceof Request ? input.url : String(input);
    const { id, email, name = 'Ada Lovelace', verified = true } = person;
    const publicKeys = {
      keys: [
        { ...idTokenKeys.publicKey.export({ format: 'jwk' }), kid: ID_TOKEN_KEY_ID, alg: 'RS256' },
      ],
    };
    if (url === `${APPLE_ORIGIN}/auth/token` && init?.body instanceof URLSearchParams) {
      appleSecret = init.body.get('client_secret') ?? '';
    }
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
      'https://www.googleapis.com/oauth2/v3/certs': publicKeys,
      [`${APPLE_ORIGIN}/auth/keys`]: publicKeys,
      'https://oauth2.googleapis.com/token': {
        access_token: 'g-token',
        id_token: idToken('google', person),
      },
      [`${APPLE_ORIGIN}/auth/token`]: {
        access_token: 'a-token',
        id_token: idToken('apple', person),
      },
    };

    return url in answers
      ? Promise.resolve(Response.json(answers[url]))
      : Promise.reject(new Error(`Unexpected request to ${url}`));
  };

  const idToken = (
    from: 'google' | 'apple',
    { id, email, name = 'Ada Lovelace', verified = true }: Person,
  ) => {
    const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url');
    const now = Math.floor(Date.now() / 1000);
    const claims = {
      ...ID_TOKEN_ISSUERS[from],
      iat: now,
      exp: now + 600,
      sub: String(id),
      email,
      email_verified: verified,
      // Apple's never carries the name.
      ...(from === 'google' ? { name } : {}),
    };
    const unsigned = `${encode({ alg: 'RS256', kid: ID_TOKEN_KEY_ID })}.${encode(claims)}`;
    const signature = sign('sha256', Buffer.from(unsigned), idTokenKeys.privateKey);

    return `${unsigned}.${signature.toString('base64url')}`;
  };

  // Apple posts its answer from its own site, so the browser holds back the API's cookies until
  // better-auth has redirected to the usual callback. The name comes the first time only.
  const postFromApple = async (state: string, { name = 'Ada Lovelace' }: Person) => {
    const [firstName, lastName] = (name ?? '').split(' ');
    const response = await auth.handler(
      new Request(`${API_AUTH}/callback/apple`, {
        method: 'POST',
        // Any cookie at all makes better-auth check the origin.
        headers: { origin: APPLE_ORIGIN, 'sec-fetch-site': 'cross-site', cookie: 'other=1' },
        body: new URLSearchParams({
          code: 'code',
          state,
          ...(name === null ? {} : { user: JSON.stringify({ name: { firstName, lastName } }) }),
        }),
      }),
    );

    return (response.headers.get('location') ?? '').replace(API_AUTH, '');
  };

  const signIn = async (name: ProviderName, as: Person, cookie = '') => {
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

    const callback =
      name === 'apple'
        ? await postFromApple(state, as)
        : `/callback/${name}?code=code&state=${encodeURIComponent(state)}`;

    return call(callback, {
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
        apple: {
          clientId: 'com.example.web',
          teamId: 'TEAM',
          keyId: 'KEY',
          privateKey: appleKeys.privateKey.export({ type: 'pkcs8', format: 'pem' }).toString(),
        },
        github: { clientId: 'github-id', clientSecret: 'github-secret' },
      },
      passkey: { rpID: 'localhost', origins: [WEB_ORIGIN] },
    });
  }, 30_000);

  beforeEach(() => {
    vi.stubGlobal('fetch', provider);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  afterAll(async () => {
    await pglite.close();
  });

  it.each(['google', 'apple', 'github'] as const)(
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
      expect(account?.accessToken).not.toMatch(/^(?:g|gh|a)-token$/);
    },
  );

  it('signs a new client secret for each Apple sign-in', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const signedAt = async () => {
      await signIn('apple', { id: 14, email: 'apple-secret@example.com' });
      const [header = '', claims = '', signature = ''] = appleSecret.split('.');
      const decode = (part: string): unknown =>
        JSON.parse(Buffer.from(part, 'base64url').toString());
      const now = Math.floor(Date.now() / 1000);

      expect(decode(header)).toEqual({ alg: 'ES256', kid: 'KEY' });
      expect(decode(claims)).toEqual({
        iss: 'TEAM',
        sub: 'com.example.web',
        aud: APPLE_ORIGIN,
        iat: now,
        exp: now + 300,
      });
      expect(
        verify(
          'sha256',
          Buffer.from(`${header}.${claims}`),
          { key: appleKeys.publicKey, dsaEncoding: 'ieee-p1363' },
          Buffer.from(signature, 'base64url'),
        ),
      ).toBe(true);
    };

    await signedAt();
    vi.setSystemTime(Date.now() + 365 * 24 * 60 * 60 * 1000);
    await signedAt();
  });

  it('keeps the name Apple sent the first time, and takes a hidden address', async () => {
    const email = 'x7f2k9@privaterelay.appleid.com';
    await signIn('apple', { id: 15, email });

    const again = await signIn('apple', { id: 15, email, name: null });

    expect(await sessionOf(again)).toMatchObject({ user: { email, name: 'Ada Lovelace' } });
  });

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

  it.each(['google', 'apple', 'github'] as const)(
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
      post('/sign-in/social', { provider: 'google', idToken: { token: idToken('google', as) } });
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

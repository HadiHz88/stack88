import { createHmac } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { Body, Controller, Post } from '@nestjs/common';
import { getDrizzleToken } from '@nestjs/drizzle';
import { Mailer, type MailSendOptions } from '@nestjs/mail';
import type { NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { StorageDisk } from '@nestjs/storage';
import { Test } from '@nestjs/testing';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import arErrors from '@stack88/i18n/locales/ar/errors.json' with { type: 'json' };
import enErrors from '@stack88/i18n/locales/en/errors.json' with { type: 'json' };
import frErrors from '@stack88/i18n/locales/fr/errors.json' with { type: 'json' };
import {
  ERROR_CODES,
  USER_IMAGE_MAX_BYTES,
  userImageUploadSchema,
  userSchema,
} from '@stack88/schemas';

import { AllowAnonymous } from './core/auth/auth.decorators.js';
import { relations } from './database/relations.js';

const storageDir = mkdtempSync(join(tmpdir(), 'stack88-storage-'));

// Set env before importing AppModule because config/env.ts parses at import time.
process.env['NODE_ENV'] = 'test';
process.env['DATABASE_URL'] = 'postgresql://postgres:postgres@localhost:5432/stack88_test';
process.env['BETTER_AUTH_SECRET'] = 'test-secret-with-at-least-32-characters-0000';
process.env['BETTER_AUTH_URL'] = 'http://localhost:3000';
process.env['TRUSTED_ORIGINS'] = 'http://localhost:5174,tauri://localhost,stack88://';
process.env['STORAGE_PROVIDER'] = 'local';
process.env['STORAGE_LOCAL_DIR'] = storageDir;
process.env['EMAIL_PROVIDER'] = 'log';
process.env['CACHE_PROVIDER'] = 'memory';

const smokePostSchema = z.object({ title: z.string().min(3), email: z.email() });

// No API route validates a body yet, so this one exercises the real global pipe and filter.
@Controller('smoke')
class SmokeValidationController {
  @Post('posts')
  @AllowAnonymous()
  create(@Body({ schema: smokePostSchema }) body: z.infer<typeof smokePostSchema>) {
    return body;
  }
}

function extractCookies(setCookie: string | string[] | undefined): string {
  if (!setCookie) {
    return '';
  }
  const list = Array.isArray(setCookie) ? setCookie : [setCookie];
  return list.map((cookie) => cookie.split(';')[0]).join('; ');
}

const SESSION_COOKIE = /better-auth\.session_token=[^;]/;
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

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

function lastMailedCode(sendSpy: { mock: { lastCall?: unknown[] | undefined } }): string {
  const [message] = (sendSpy.mock.lastCall ?? []) as [MailSendOptions?];
  return /\b(\d{6})\b/.exec(String(message?.text))?.[1] ?? '';
}

describe('API smoke suite (PGlite + NodeAdapter.inject)', () => {
  let pglite: PGlite;
  let app: NestNodeApplication;
  let adapter: NodeAdapter;

  // Running every Drizzle migration in PGlite and compiling AppModule is most of this suite's ~8s
  // on GitHub runners, too close to Vitest's 10s hook default.
  beforeAll(async () => {
    const [{ AppModule }, { configureApp, createHttpAdapter }] = await Promise.all([
      import('./app.module.js'),
      import('./app.setup.js'),
    ]);

    pglite = new PGlite();
    const db = drizzle({ client: pglite, relations });
    await migrate(db, { migrationsFolder: resolve(import.meta.dirname, '../drizzle') });

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [SmokeValidationController],
    })
      .overrideProvider(getDrizzleToken())
      .useValue(db)
      .compile();

    adapter = createHttpAdapter();
    app = moduleRef.createNestApplication<NestNodeApplication>(adapter, {
      bodyParser: false,
      logger: false,
    });
    await configureApp(app);
    await app.init();
  }, 30_000);

  afterAll(async () => {
    await app.close();
    await pglite.close();
    rmSync(storageDir, { recursive: true, force: true });
  });

  it('serves /health/live and /health with security headers and x-request-id', async () => {
    const live = await adapter.inject({
      method: 'GET',
      url: '/health/live',
      headers: { 'x-request-id': 'smoke-req-1' },
    });

    expect(live.statusCode).toBe(200);
    expect(live.headers['x-request-id']).toBe('smoke-req-1');
    expect(live.headers['x-content-type-options']).toBe('nosniff');
    expect(live.headers['x-frame-options']).toBe('DENY');

    const ready = await adapter.inject({ method: 'GET', url: '/health' });
    expect(ready.statusCode).toBe(200);
    expect(ready.json()).toMatchObject({
      status: 'ok',
      details: {
        database: { status: 'up' },
        redis: { status: 'up', configured: false },
      },
    });
  });

  it('protects /v1/users/me and returns the signed-in user after sign-up', async () => {
    const anonymous = await adapter.inject({ method: 'GET', url: '/v1/users/me' });
    expect(anonymous.statusCode).toBe(401);

    const signUp = await adapter.inject({
      method: 'POST',
      url: '/api/auth/sign-up/email',
      headers: {
        'content-type': 'application/json',
        origin: 'http://localhost:5174',
      },
      payload: JSON.stringify({
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        password: 'super-secure-password',
      }),
    });

    expect(signUp.statusCode).toBe(200);
    const cookie = extractCookies(signUp.headers['set-cookie']);
    expect(cookie).toContain('better-auth.session_token=');

    const me = await adapter.inject({
      method: 'GET',
      url: '/v1/users/me',
      headers: { cookie },
    });

    expect(me.statusCode).toBe(200);
    const user = userSchema.parse(me.json());
    expect(user.email).toBe('ada@example.com');
    expect(user.name).toBe('Ada Lovelace');
    expect(user.role).toBe('user');
  });

  it('refuses non-safe cross-origin writes from untrusted origins', async () => {
    const response = await adapter.inject({
      method: 'POST',
      url: '/v1/users/me',
      headers: { origin: 'https://untrusted.example', host: 'localhost:3000' },
    });

    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({
      statusCode: 403,
      errorCode: ERROR_CODES.FORBIDDEN,
    });
  });

  it('supports signed text and JSON uploads and signed downloads through @nestjs/storage LocalDisk', async () => {
    const disk = app.get(StorageDisk);
    const content = JSON.stringify({ hello: 'stack88 storage' });

    const upload = await disk.signedUpload('smoke/payload.json', {
      expiresIn: '5m',
      contentType: 'application/json',
      contentLength: Buffer.byteLength(content),
    });

    const uploadUrl = new URL(upload.url);
    const put = await adapter.inject({
      method: 'PUT',
      url: `${uploadUrl.pathname}${uploadUrl.search}`,
      headers: upload.headers,
      payload: content,
    });
    expect(put.statusCode).toBe(200);
    expect(put.headers.etag).toBeTruthy();

    const downloadUrl = new URL(await disk.signedUrl('smoke/payload.json', { expiresIn: '5m' }));
    const get = await adapter.inject({
      method: 'GET',
      url: `${downloadUrl.pathname}${downloadUrl.search}`,
    });
    expect(get.statusCode).toBe(200);
    expect(get.body).toBe(content);
  });

  it('sends localized Better Auth emails matching Accept-Language via MailService', async () => {
    const mailer = app.get(Mailer);
    const sendSpy = vi.spyOn(mailer, 'send');

    const response = await adapter.inject({
      method: 'POST',
      url: '/api/auth/request-password-reset',
      headers: {
        'content-type': 'application/json',
        origin: 'http://localhost:5174',
        'accept-language': 'fr-FR,fr;q=0.9,en;q=0.8',
      },
      payload: JSON.stringify({
        email: 'ada@example.com',
        redirectTo: 'http://localhost:5174/reset',
      }),
    });

    expect(response.statusCode).toBe(200);
    expect(sendSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'ada@example.com',
        subject: 'Réinitialisez votre mot de passe stack88',
      }),
    );

    sendSpy.mockRestore();
  });

  it('sends Arabic emails right to left', async () => {
    const mailer = app.get(Mailer);
    const sendSpy = vi.spyOn(mailer, 'send');

    const response = await adapter.inject({
      method: 'POST',
      url: '/api/auth/request-password-reset',
      headers: {
        'content-type': 'application/json',
        origin: 'http://localhost:5174',
        'accept-language': 'ar-LB,ar;q=0.9',
      },
      payload: JSON.stringify({
        email: 'ada@example.com',
        redirectTo: 'http://localhost:5174/reset',
      }),
    });

    expect(response.statusCode).toBe(200);
    // `send` is overloaded; the service only uses the options form.
    const [message] = (sendSpy.mock.lastCall ?? []) as [MailSendOptions?];
    expect(message?.subject).toBe('أعد تعيين كلمة مرور stack88');
    expect(String(message?.html)).toContain('<html dir="rtl" lang="ar">');

    sendSpy.mockRestore();
  });

  it('exposes /docs-json and /docs on GET with Nest /v1 and Better Auth routes', async () => {
    const docs = await adapter.inject({ method: 'GET', url: '/docs-json' });

    expect(docs.statusCode).toBe(200);
    const spec = docs.json<{ paths: Record<string, unknown> }>();
    expect(spec.paths['/v1/users/me']).toBeDefined();
    expect(Object.keys(spec.paths).some((path) => path.startsWith('/api/auth/'))).toBe(true);

    const htmlDocs = await adapter.inject({ method: 'GET', url: '/docs' });
    expect(htmlDocs.statusCode).toBe(200);
    expect(htmlDocs.headers['content-type']).toContain('text/html');

    const invalidMethod = await adapter.inject({ method: 'POST', url: '/docs-json' });
    expect(invalidMethod.statusCode).toBe(404);
  });

  it('accepts mobile auth requests with expo-origin matching the trusted scheme', async () => {
    const signIn = await adapter.inject({
      method: 'POST',
      url: '/api/auth/sign-in/email',
      headers: {
        'content-type': 'application/json',
        'expo-origin': 'stack88://',
      },
      payload: JSON.stringify({
        email: 'ada@example.com',
        password: 'super-secure-password',
      }),
    });

    expect(signIn.statusCode).toBe(200);
    const cookie = extractCookies(signIn.headers['set-cookie']);
    expect(cookie).toContain('better-auth.session_token=');
  });

  it('authenticates the desktop app with a bearer token issued to its Tauri origin', async () => {
    const preflight = await adapter.inject({
      method: 'OPTIONS',
      url: '/v1/users/me',
      headers: {
        origin: 'tauri://localhost',
        'access-control-request-method': 'GET',
        'access-control-request-headers': 'authorization',
      },
    });
    expect(preflight.headers['access-control-allow-origin']).toBe('tauri://localhost');

    const signIn = await adapter.inject({
      method: 'POST',
      url: '/api/auth/sign-in/email',
      headers: { 'content-type': 'application/json', origin: 'tauri://localhost' },
      payload: JSON.stringify({ email: 'ada@example.com', password: 'super-secure-password' }),
    });

    expect(signIn.statusCode).toBe(200);
    expect(signIn.headers['access-control-expose-headers']).toContain('set-auth-token');
    const token = signIn.headers['set-auth-token'];
    expect(token).toEqual(expect.any(String));

    const me = await adapter.inject({
      method: 'GET',
      url: '/v1/users/me',
      headers: { origin: 'tauri://localhost', authorization: `Bearer ${String(token)}` },
    });

    expect(me.statusCode).toBe(200);
    expect(userSchema.parse(me.json()).email).toBe('ada@example.com');
  });

  describe('profile images', () => {
    const web = { 'content-type': 'application/json', origin: 'http://localhost:5174' };
    const png = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');
    let cookie = '';

    const requestUpload = (payload: unknown, headers: Record<string, string> = { cookie }) =>
      adapter.inject({
        method: 'POST',
        url: '/v1/users/me/image/upload',
        headers: { ...web, ...headers },
        payload: JSON.stringify(payload),
      });

    const confirm = (key: string) =>
      adapter.inject({
        method: 'PUT',
        url: '/v1/users/me/image',
        headers: { ...web, cookie },
        payload: JSON.stringify({ key }),
      });

    async function uploadPng(): Promise<string> {
      const response = await requestUpload({ contentType: 'image/png', contentLength: png.length });
      expect(response.statusCode).toBe(200);
      const upload = userImageUploadSchema.parse(response.json());
      const target = new URL(upload.url);
      const put = await adapter.inject({
        method: 'PUT',
        url: `${target.pathname}${target.search}`,
        headers: { ...upload.headers, origin: 'http://localhost:5174' },
        payload: png,
      });
      expect(put.statusCode).toBe(200);
      return upload.key;
    }

    beforeAll(async () => {
      const signUp = await adapter.inject({
        method: 'POST',
        url: '/api/auth/sign-up/email',
        headers: web,
        payload: JSON.stringify({
          name: 'Hedy Lamarr',
          email: 'hedy@example.com',
          password: 'frequency-hopping-password',
        }),
      });
      cookie = extractCookies(signUp.headers['set-cookie']);
    });

    it('needs a session to sign an upload', async () => {
      const response = await requestUpload({ contentType: 'image/png', contentLength: 10 }, {});

      expect(response.statusCode).toBe(401);
    });

    it('refuses a type that is not a raster image, and a file over the cap', async () => {
      for (const payload of [
        { contentType: 'image/svg+xml', contentLength: 10 },
        { contentType: 'image/png', contentLength: USER_IMAGE_MAX_BYTES + 1 },
      ]) {
        const response = await requestUpload(payload);

        expect(response.statusCode).toBe(400);
        expect(response.json()).toMatchObject({ errorCode: ERROR_CODES.VALIDATION_FAILED });
      }
    });

    it('refuses to confirm a key signed for someone else', async () => {
      const response = await confirm(
        'avatars/1e2d3c4b-5a69-4788-97a6-b5c4d3e2f100/0b8e8a0e-4f3a-4c1e-9a52-3f0d2b7c9e11.png',
      );

      expect(response.statusCode).toBe(403);
    });

    it('uploads, sets, serves and replaces the image', async () => {
      const firstKey = await uploadPng();
      const first = await confirm(firstKey);
      expect(first.statusCode).toBe(200);
      const firstUrl = new URL(userSchema.parse(first.json()).image ?? '');

      const me = await adapter.inject({ method: 'GET', url: '/v1/users/me', headers: { cookie } });
      expect(userSchema.parse(me.json()).image).toBe(firstUrl.href);

      const served = await adapter.inject({ method: 'GET', url: firstUrl.pathname });
      expect(served.statusCode).toBe(200);
      expect(served.headers['content-type']).toBe('image/png');
      expect(served.headers['cache-control']).toContain('immutable');
      expect(served.rawPayload.equals(png)).toBe(true);

      const second = await confirm(await uploadPng());
      expect(second.statusCode).toBe(200);
      expect(userSchema.parse(second.json()).image).not.toBe(firstUrl.href);

      const replaced = await adapter.inject({ method: 'GET', url: firstUrl.pathname });
      expect(replaced.statusCode).toBe(404);
    });

    it('removes the image and its file', async () => {
      const set = await confirm(await uploadPng());
      const imageUrl = new URL(userSchema.parse(set.json()).image ?? '');

      const removed = await adapter.inject({
        method: 'DELETE',
        url: '/v1/users/me/image',
        headers: { origin: 'http://localhost:5174', cookie },
      });
      expect(removed.statusCode).toBe(200);
      expect(userSchema.parse(removed.json()).image).toBeNull();

      const served = await adapter.inject({ method: 'GET', url: imageUrl.pathname });
      expect(served.statusCode).toBe(404);
    });
  });

  describe('localized error envelopes', () => {
    const localized = [
      ['fr', frErrors],
      ['ar', arErrors],
    ] as const;

    it.each(localized)('translates a 404 into %s', async (locale, catalog) => {
      const response = await adapter.inject({
        method: 'GET',
        url: '/v1/does-not-exist',
        headers: { 'accept-language': locale },
      });

      expect(response.statusCode).toBe(404);
      expect(response.headers['content-language']).toBe(locale);
      expect(response.json()).toEqual({
        statusCode: 404,
        error: 'Not Found',
        errorCode: ERROR_CODES.NOT_FOUND,
        message: catalog.codes.NOT_FOUND,
      });
    });

    it.each(localized)('translates a 401 into %s', async (locale, catalog) => {
      const response = await adapter.inject({
        method: 'GET',
        url: '/v1/users/me',
        headers: { 'accept-language': locale },
      });

      expect(response.statusCode).toBe(401);
      expect(response.json()).toMatchObject({
        errorCode: ERROR_CODES.UNAUTHORIZED,
        message: catalog.codes.UNAUTHORIZED,
      });
    });

    it.each(localized)('translates a validation failure into %s', async (locale, catalog) => {
      const response = await adapter.inject({
        method: 'POST',
        url: '/v1/smoke/posts',
        headers: {
          'content-type': 'application/json',
          origin: 'http://localhost:5174',
          'accept-language': locale,
        },
        payload: JSON.stringify({ title: 'Hi', email: 'nope' }),
      });

      expect(response.statusCode).toBe(400);
      expect(response.json()).toEqual({
        statusCode: 400,
        error: 'Bad Request',
        errorCode: ERROR_CODES.VALIDATION_FAILED,
        message: catalog.codes.VALIDATION_FAILED,
        ctx: {
          validationErrors: [
            { field: 'title', message: expect.stringContaining('3') as string },
            { field: 'email', message: catalog.validation.invalid_format.email },
          ],
        },
      });
    });

    it('translates a body the JSON parser rejects', async () => {
      const response = await adapter.inject({
        method: 'POST',
        url: '/v1/smoke/posts',
        headers: {
          'content-type': 'application/json',
          origin: 'http://localhost:5174',
          'accept-language': 'fr',
        },
        payload: '{"title":',
      });

      expect(response.statusCode).toBe(400);
      expect(response.json()).toMatchObject({
        errorCode: ERROR_CODES.BAD_REQUEST,
        message: frErrors.codes.BAD_REQUEST,
      });
    });

    it.each([
      ['an unsupported', { 'accept-language': 'de-DE,de;q=0.9' }],
      ['a missing', {}],
    ])('falls back to English for %s language', async (_, headers) => {
      const response = await adapter.inject({
        method: 'POST',
        url: '/v1/smoke/posts',
        headers: {
          'content-type': 'application/json',
          origin: 'http://localhost:5174',
          ...headers,
        },
        payload: JSON.stringify({ title: 'Hi', email: 'nope' }),
      });

      expect(response.json()).toMatchObject({
        errorCode: ERROR_CODES.VALIDATION_FAILED,
        message: enErrors.codes.VALIDATION_FAILED,
        ctx: {
          validationErrors: [
            { field: 'title', message: 'Use at least 3 characters.' },
            { field: 'email', message: enErrors.validation.invalid_format.email },
          ],
        },
      });
    });
  });

  describe('auth flows', () => {
    const web = { 'content-type': 'application/json', origin: 'http://localhost:5174' };
    const email = 'grace@example.com';
    const password = 'another-secure-password';
    let cookie = '';

    const post = (url: string, payload: unknown, headers: Record<string, string> = {}) =>
      adapter.inject({
        method: 'POST',
        url,
        headers: { ...web, ...headers },
        payload: JSON.stringify(payload),
      });

    it('publishes the sign-in methods it offers and turns the others off', async () => {
      const config = await adapter.inject({ method: 'GET', url: '/v1/auth/config' });
      expect(config.statusCode).toBe(200);
      expect(config.json()).toEqual({
        methods: ['password', 'email-code', 'passkey', 'two-factor'],
        emailVerification: 'optional',
      });

      const magicLink = await post('/api/auth/sign-in/magic-link', { email });
      expect(magicLink.statusCode).toBe(404);
    });

    it('mails a code on sign-up and verifies the email with it', async () => {
      const sendSpy = vi.spyOn(app.get(Mailer), 'send');

      const signUp = await post('/api/auth/sign-up/email', {
        name: 'Grace Hopper',
        email,
        password,
      });
      expect(signUp.statusCode).toBe(200);
      expect(signUp.json<{ user: { emailVerified: boolean } }>().user.emailVerified).toBe(false);
      expect(sendSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({ to: email, subject: 'Confirm your stack88 email' }),
      );

      const verified = await post('/api/auth/email-otp/verify-email', {
        email,
        otp: lastMailedCode(sendSpy),
      });
      expect(verified.statusCode).toBe(200);
      expect(verified.json<{ user: { emailVerified: boolean } }>().user.emailVerified).toBe(true);

      sendSpy.mockRestore();
    });

    it('signs in with a mailed one-time code, and mails nothing to an unknown address', async () => {
      const sendSpy = vi.spyOn(app.get(Mailer), 'send');

      const unknown = await post('/api/auth/email-otp/send-verification-otp', {
        email: 'nobody@example.com',
        type: 'sign-in',
      });
      expect(unknown.statusCode).toBe(200);
      expect(sendSpy).not.toHaveBeenCalled();

      const sent = await post('/api/auth/email-otp/send-verification-otp', {
        email,
        type: 'sign-in',
      });
      expect(sent.statusCode).toBe(200);

      const wrong = await post('/api/auth/sign-in/email-otp', { email, otp: '000000' });
      expect(wrong.statusCode).toBe(400);

      const signIn = await post('/api/auth/sign-in/email-otp', {
        email,
        otp: lastMailedCode(sendSpy),
      });
      expect(signIn.statusCode).toBe(200);
      cookie = extractCookies(signIn.headers['set-cookie']);
      expect(cookie).toContain('better-auth.session_token=');

      sendSpy.mockRestore();
    });

    it('offers passkey registration bound to the web origin', async () => {
      const options = await adapter.inject({
        method: 'GET',
        url: '/api/auth/passkey/generate-register-options',
        headers: { ...web, cookie },
      });

      expect(options.statusCode).toBe(200);
      expect(options.json<{ rp: { id: string; name: string } }>().rp).toEqual({
        id: 'localhost',
        name: 'stack88',
      });
    });

    it('enables an authenticator app, then asks for it on the next password sign-in', async () => {
      const enable = await post('/api/auth/two-factor/enable', { password }, { cookie });
      expect(enable.statusCode).toBe(200);
      const { totpURI, backupCodes } = enable.json<{ totpURI: string; backupCodes: string[] }>();
      expect(backupCodes.length).toBeGreaterThan(0);

      const activate = await post(
        '/api/auth/two-factor/verify-totp',
        { code: totpFromUri(totpURI) },
        { cookie },
      );
      expect(activate.statusCode).toBe(200);

      const signIn = await post('/api/auth/sign-in/email', { email, password });
      expect(signIn.statusCode).toBe(200);
      expect(signIn.json()).toEqual({ twoFactorRedirect: true, twoFactorMethods: ['totp', 'otp'] });
      const challenge = extractCookies(signIn.headers['set-cookie']);
      expect(challenge).not.toMatch(SESSION_COOKIE);

      const backup = await post(
        '/api/auth/two-factor/verify-backup-code',
        { code: backupCodes[0] },
        { cookie: challenge },
      );
      expect(backup.statusCode).toBe(200);
      expect(extractCookies(backup.headers['set-cookie'])).toMatch(SESSION_COOKIE);
    });

    it('accepts a mailed code as the second factor', async () => {
      const sendSpy = vi.spyOn(app.get(Mailer), 'send');

      const signIn = await post('/api/auth/sign-in/email', { email, password });
      const challenge = extractCookies(signIn.headers['set-cookie']);

      const sent = await post('/api/auth/two-factor/send-otp', {}, { cookie: challenge });
      expect(sent.statusCode).toBe(200);
      expect(sendSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({ to: email, subject: 'Your stack88 verification code' }),
      );

      const verified = await post(
        '/api/auth/two-factor/verify-otp',
        { code: lastMailedCode(sendSpy) },
        { cookie: challenge },
      );
      expect(verified.statusCode).toBe(200);
      expect(extractCookies(verified.headers['set-cookie'])).toMatch(SESSION_COOKIE);

      sendSpy.mockRestore();
    });
  });
});

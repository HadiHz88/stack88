import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { getDrizzleToken } from '@nestjs/drizzle';
import type { NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { StorageDisk } from '@nestjs/storage';
import { Test } from '@nestjs/testing';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { ERROR_CODES, userSchema } from '@monostack-kit/schemas';

import { relations } from './database/relations.js';

const storageDir = mkdtempSync(join(tmpdir(), 'monostack-kit-storage-'));

// Set env before importing AppModule because config/env.ts parses at import time.
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/monostack_kit_test';
process.env.BETTER_AUTH_SECRET = 'test-secret-with-at-least-32-characters-0000';
process.env.BETTER_AUTH_URL = 'http://localhost:3000';
process.env.TRUSTED_ORIGINS = 'http://localhost:5174';
process.env.STORAGE_PROVIDER = 'local';
process.env.STORAGE_LOCAL_DIR = storageDir;
process.env.EMAIL_PROVIDER = 'log';
process.env.CACHE_PROVIDER = 'memory';

function extractCookies(setCookie: string | string[] | undefined): string {
  if (!setCookie) return '';
  const list = Array.isArray(setCookie) ? setCookie : [setCookie];
  return list.map((cookie) => cookie.split(';')[0]).join('; ');
}

describe('API smoke suite (PGlite + NodeAdapter.inject)', () => {
  let pglite: PGlite;
  let app: NestNodeApplication;
  let adapter: NodeAdapter;

  beforeAll(async () => {
    const [{ AppModule }, { configureApp, createHttpAdapter }] = await Promise.all([
      import('./app.module.js'),
      import('./app.setup.js'),
    ]);

    pglite = new PGlite();
    const db = drizzle({ client: pglite, relations });
    await migrate(db, { migrationsFolder: resolve(import.meta.dirname, '../drizzle') });

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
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
  });

  afterAll(async () => {
    await app?.close();
    await pglite?.close();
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

  it('refuses non-safe writes from untrusted origins with INVALID_ORIGIN', async () => {
    const response = await adapter.inject({
      method: 'POST',
      url: '/v1/users/me',
      headers: { origin: 'https://untrusted.example' },
    });

    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({
      statusCode: 403,
      errorCode: ERROR_CODES.INVALID_ORIGIN,
    });
  });

  it('supports signed upload and signed download through @nestjs/storage LocalDisk', async () => {
    const disk = app.get(StorageDisk);
    const content = 'hello monostack storage';

    const upload = await disk.signedUpload('smoke/hello.txt', {
      expiresIn: '5m',
      contentType: 'text/plain',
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

    const downloadUrl = new URL(await disk.signedUrl('smoke/hello.txt', { expiresIn: '5m' }));
    const get = await adapter.inject({
      method: 'GET',
      url: `${downloadUrl.pathname}${downloadUrl.search}`,
    });
    expect(get.statusCode).toBe(200);
    expect(get.body).toBe(content);
  });

  it('composes localized auth emails via MailComposer (@nestjs/mail + @nestjs/i18n)', async () => {
    const { MailComposer } = await import('./core/mail/mail.composer.js');
    const composer = app.get(MailComposer);

    await expect(
      composer.sendResetPassword({
        to: 'ada@example.com',
        name: 'Ada',
        url: 'http://localhost:5174/reset?token=abc',
        locale: 'fr',
      }),
    ).resolves.toBeUndefined();
  });

  it('exposes /docs-json with both Nest /v1 routes and Better Auth routes', async () => {
    const docs = await adapter.inject({ method: 'GET', url: '/docs-json' });

    expect(docs.statusCode).toBe(200);
    const spec = docs.json() as { paths: Record<string, unknown> };
    expect(spec.paths['/v1/users/me']).toBeDefined();
    expect(Object.keys(spec.paths).some((path) => path.startsWith('/api/auth/'))).toBe(true);
  });
});

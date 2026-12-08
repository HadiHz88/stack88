import { readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { StorageDisk } from '@nestjs/storage';
import { Test } from '@nestjs/testing';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { userImageUploadSchema, userSchema, type UserImageUpload } from '@stack88/schemas';

import { AUTH_CACHE_PREFIX } from './core/auth/auth.constants.js';
import type { CacheKvService } from './core/cache/cache-kv.service.js';

// The services `pnpm services:up` starts, with the credentials compose.yaml gives them. The suite
// migrates a database of its own, so it never touches the development data in `stack88_db`.
const POSTGRES_URL = 'postgresql://postgres:postgres@localhost:5432';
const DATABASE = 'stack88_integration';
const DATABASE_URL = `${POSTGRES_URL}/${DATABASE}`;
const DROP_DATABASE = `DROP DATABASE IF EXISTS ${DATABASE} WITH (FORCE)`;
const WEB_ORIGIN = 'http://localhost:5174';

// Set env before importing AppModule because config/env.ts parses at import time.
process.env['NODE_ENV'] = 'test';
process.env['DATABASE_URL'] = DATABASE_URL;
process.env['BETTER_AUTH_SECRET'] = 'integration-secret-with-at-least-32-characters';
process.env['BETTER_AUTH_URL'] = 'http://localhost:3000';
process.env['TRUSTED_ORIGINS'] = WEB_ORIGIN;
process.env['S3_BUCKET'] = 'stack88';
process.env['S3_REGION'] = 'us-east-1';
process.env['S3_ACCESS_KEY_ID'] = 'stack88-dev';
process.env['S3_SECRET_ACCESS_KEY'] = 'stack88-dev-secret-key';
process.env['S3_ENDPOINT'] = 'http://localhost:9000';
process.env['EMAIL_PROVIDER'] = 'log';
process.env['CACHE_PROVIDER'] = 'redis';
process.env['REDIS_URL'] = 'redis://localhost:6379';

const MIGRATIONS_FOLDER = resolve(import.meta.dirname, '../drizzle');

async function onServer(...statements: string[]): Promise<void> {
  const admin = new Pool({ connectionString: `${POSTGRES_URL}/postgres` });
  try {
    for (const statement of statements) {
      await admin.query(statement);
    }
  } finally {
    await admin.end();
  }
}

function sessionCookie(setCookie: string | string[] | undefined): string {
  const list = Array.isArray(setCookie) ? setCookie : [setCookie ?? ''];
  return list.map((cookie) => cookie.split(';')[0]).join('; ');
}

// The cookie carries `<token>.<signature>`; better-auth caches the session under the bare token.
function sessionToken(cookie: string): string {
  const value = /better-auth\.session_token=([^;]+)/.exec(cookie)?.[1] ?? '';
  return decodeURIComponent(value).split('.')[0] ?? '';
}

describe('API integration suite (Postgres, Redis and RustFS from compose.yaml)', () => {
  let pool: Pool;
  let app: NestNodeApplication;
  let adapter: NodeAdapter;
  let kv: CacheKvService;

  beforeAll(async () => {
    await onServer(DROP_DATABASE, `CREATE DATABASE ${DATABASE}`);
    pool = new Pool({ connectionString: DATABASE_URL });
    await migrate(drizzle({ client: pool }), { migrationsFolder: MIGRATIONS_FOLDER });

    const [{ AppModule }, { configureApp, createHttpAdapter }, { CacheKvService }] =
      await Promise.all([
        import('./app.module.js'),
        import('./app.setup.js'),
        import('./core/cache/cache-kv.service.js'),
      ]);
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();

    adapter = createHttpAdapter();
    app = moduleRef.createNestApplication<NestNodeApplication>(adapter, {
      bodyParser: false,
      logger: false,
    });
    await configureApp(app);
    await app.init();
    kv = app.get(CacheKvService);
  });

  afterAll(async () => {
    await app.close();
    await pool.end();
    await onServer(DROP_DATABASE);
  });

  it('applies every migration to Postgres, and a second run applies none', async () => {
    const entries = await readdir(MIGRATIONS_FOLDER, { withFileTypes: true });
    const migrations = entries.filter((entry) => entry.isDirectory()).length;
    const countApplied = async () =>
      (
        await pool.query<{ count: number }>(
          'SELECT count(*)::int FROM drizzle.__drizzle_migrations',
        )
      ).rows[0]?.count;

    expect(await countApplied()).toBe(migrations);
    await migrate(drizzle({ client: pool }), { migrationsFolder: MIGRATIONS_FOLDER });
    expect(await countApplied()).toBe(migrations);

    const tables = await pool.query<{ table_name: string }>(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'",
    );
    expect(tables.rows.map((row) => row.table_name)).toEqual(
      expect.arrayContaining(['users', 'sessions', 'accounts', 'verifications']),
    );
  });

  it('reports Postgres and Redis up', async () => {
    const health = await adapter.inject({ method: 'GET', url: '/health' });

    expect(health.statusCode).toBe(200);
    expect(health.json()).toMatchObject({
      status: 'ok',
      details: {
        database: { status: 'up' },
        redis: { status: 'up', configured: true },
      },
    });
  });

  it('signs up and caches the session in Redis', async () => {
    const signUp = await adapter.inject({
      method: 'POST',
      url: '/api/auth/sign-up/email',
      headers: { 'content-type': 'application/json', origin: WEB_ORIGIN },
      payload: JSON.stringify({
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        password: 'super-secure-password',
      }),
    });
    expect(signUp.statusCode).toBe(200);
    const cookie = sessionCookie(signUp.headers['set-cookie']);

    expect(kv.isRedisEnabled).toBe(true);
    const cached = await kv.get(`${AUTH_CACHE_PREFIX}${sessionToken(cookie)}`);
    expect(JSON.parse(cached ?? 'null')).toMatchObject({ user: { email: 'ada@example.com' } });

    const me = await adapter.inject({ method: 'GET', url: '/v1/users/me', headers: { cookie } });
    expect(me.statusCode).toBe(200);
    expect(userSchema.parse(me.json()).email).toBe('ada@example.com');
  });

  describe('profile images in RustFS', () => {
    const web = { 'content-type': 'application/json', origin: WEB_ORIGIN };
    const png = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');
    let cookie = '';

    async function signUpload(): Promise<UserImageUpload> {
      const response = await adapter.inject({
        method: 'POST',
        url: '/v1/users/me/image/upload',
        headers: { ...web, cookie },
        payload: JSON.stringify({ contentType: 'image/png', contentLength: png.length }),
      });
      expect(response.statusCode).toBe(200);
      return userImageUploadSchema.parse(response.json());
    }

    const put = (upload: UserImageUpload, headers: Record<string, string> = upload.headers) =>
      fetch(upload.url, { method: upload.method, headers, body: png });

    async function setImage(): Promise<{ key: string; url: URL }> {
      const upload = await signUpload();
      const stored = await put(upload);
      expect(stored.status).toBe(200);

      const confirmed = await adapter.inject({
        method: 'PUT',
        url: '/v1/users/me/image',
        headers: { ...web, cookie },
        payload: JSON.stringify({ key: upload.key }),
      });
      expect(confirmed.statusCode).toBe(200);
      return { key: upload.key, url: new URL(userSchema.parse(confirmed.json()).image ?? '') };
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
      cookie = sessionCookie(signUp.headers['set-cookie']);
    });

    it('lets the web origin preflight an upload to the bucket, and refuses another origin', async () => {
      const upload = await signUpload();
      const preflight = (origin: string) =>
        fetch(upload.url, {
          method: 'OPTIONS',
          headers: {
            origin,
            'access-control-request-method': 'PUT',
            'access-control-request-headers': 'content-type',
          },
        });

      const allowed = await preflight(WEB_ORIGIN);
      expect(allowed.status).toBe(200);
      expect(allowed.headers.get('access-control-allow-origin')).toBe(WEB_ORIGIN);
      expect(allowed.headers.get('access-control-allow-methods')).toContain('PUT');

      const refused = await preflight('https://untrusted.example');
      expect(refused.headers.get('access-control-allow-origin')).toBeNull();
    });

    it('refuses an upload whose headers do not match the signature', async () => {
      const upload = await signUpload();

      const tampered = await put(upload, { ...upload.headers, 'content-type': 'image/jpeg' });

      expect(tampered.status).toBe(403);
      expect(await app.get(StorageDisk).exists(upload.key)).toBe(false);
    });

    it('uploads, sets, serves, replaces and removes the image', async () => {
      const disk = app.get(StorageDisk);

      const first = await setImage();
      const served = await adapter.inject({ method: 'GET', url: first.url.pathname });
      expect(served.statusCode).toBe(200);
      expect(served.headers['content-type']).toBe('image/png');
      expect(served.rawPayload.equals(png)).toBe(true);

      const second = await setImage();
      expect(second.key).not.toBe(first.key);
      expect(await disk.exists(first.key)).toBe(false);
      expect(await disk.exists(second.key)).toBe(true);
      const replaced = await adapter.inject({ method: 'GET', url: first.url.pathname });
      expect(replaced.statusCode).toBe(404);

      const removed = await adapter.inject({
        method: 'DELETE',
        url: '/v1/users/me/image',
        headers: { origin: WEB_ORIGIN, cookie },
      });
      expect(removed.statusCode).toBe(200);
      expect(userSchema.parse(removed.json()).image).toBeNull();
      expect(await disk.exists(second.key)).toBe(false);
    });
  });
});

import { randomUUID } from 'node:crypto';
import { readdir } from 'node:fs/promises';
import { createClient } from '@keyv/redis';
import { lockStoreContract } from '@nestjs/locks/testing';
import { StorageDisk } from '@nestjs/storage';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';
import { beforeAll, describe, expect, it } from 'vitest';

import { imageUploadSchema, userSchema, type ImageUpload } from '@project-manager/schemas';

import { AUTH_CACHE_PREFIX } from './core/auth/auth.constants.js';
import { CacheKvService } from './core/cache/cache-kv.service.js';
import { LocksStoreService } from './core/locks/locks-store.service.js';
import { createTestApp } from './test/test-app.factory.js';
import type { TestApp } from './test/test-app.types.js';
import { sessionCookie, sessionToken, signUp } from './test/test-auth.utils.js';
import {
  MIGRATIONS_FOLDER,
  PNG_HEX,
  UNTRUSTED_ORIGIN,
  WEB_JSON_HEADERS,
  WEB_ORIGIN,
} from './test/test.constants.js';

// vitest.config.ts points DATABASE_URL at a database of the suite's own, which it recreates on
// every run so the development data in `project_manager_db` is never touched.
const DATABASE_URL = process.env['DATABASE_URL'] ?? '';
const DATABASE = new URL(DATABASE_URL).pathname.slice(1);
const SERVER_URL = Object.assign(new URL(DATABASE_URL), { pathname: '/postgres' }).href;
const DROP_DATABASE = `DROP DATABASE IF EXISTS ${DATABASE} WITH (FORCE)`;

const png = Buffer.from(PNG_HEX, 'hex');

async function onServer(...statements: string[]): Promise<void> {
  const server = new Pool({ connectionString: SERVER_URL });
  try {
    for (const statement of statements) {
      await server.query(statement);
    }
  } finally {
    await server.end();
  }
}

describe('API against Postgres, Redis and RustFS (integration)', () => {
  let pool: Pool;
  let api: TestApp;

  beforeAll(async () => {
    await onServer(DROP_DATABASE, `CREATE DATABASE ${DATABASE}`);
    pool = new Pool({ connectionString: DATABASE_URL });
    return async () => {
      await pool.end();
      await onServer(DROP_DATABASE);
    };
  });

  beforeAll(async () => {
    await migrate(drizzle({ client: pool }), { migrationsFolder: MIGRATIONS_FOLDER });
    api = await createTestApp();
    return api.close;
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
    const health = await api.adapter.inject({ method: 'GET', url: '/health' });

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
    const cookie = await signUp(api.adapter, {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'super-secure-password',
    });

    const kv = api.app.get(CacheKvService);
    expect(kv.isRedisEnabled).toBe(true);
    const cached = await kv.get(`${AUTH_CACHE_PREFIX}${sessionToken(cookie)}`);
    expect(JSON.parse(cached ?? 'null')).toMatchObject({ user: { email: 'ada@example.com' } });

    const me = await api.adapter.inject({
      method: 'GET',
      url: '/v1/users/me',
      headers: { cookie },
    });
    expect(me.statusCode).toBe(200);
    expect(userSchema.parse(me.json()).email).toBe('ada@example.com');
  });

  it('counts in Redis, and the counter expires a fixed time after its first increment', async () => {
    const kv = api.app.get(CacheKvService);
    const key = `integration:counter:${randomUUID()}`;
    const redis = createClient({ url: process.env['REDIS_URL'] });
    await redis.connect();

    try {
      expect(await kv.increment(key, 60)).toBe(1);
      expect(await kv.increment(key, 600)).toBe(2);

      const ttl = await redis.ttl(key);
      expect(ttl).toBeGreaterThan(0);
      expect(ttl).toBeLessThanOrEqual(60);
    } finally {
      await kv.delete(key);
      await redis.close();
    }
  });

  it('keeps sessions cached in Redis in step with what the users module writes', async () => {
    const password = 'super-secure-password';
    const kv = api.app.get(CacheKvService);
    const cachedUser = async (cookie: string) =>
      (
        JSON.parse((await kv.get(`${AUTH_CACHE_PREFIX}${sessionToken(cookie)}`)) ?? 'null') as {
          user?: { name: string; role: string };
        } | null
      )?.user;

    await signUp(api.adapter, { name: 'Margaret', email: 'margaret@example.com', password });
    await pool.query("UPDATE users SET role = 'admin' WHERE email = 'margaret@example.com'");
    // A session made before the direct UPDATE above would still cache the old role.
    const signIn = await api.adapter.inject({
      method: 'POST',
      url: '/api/auth/sign-in/email',
      headers: WEB_JSON_HEADERS,
      payload: JSON.stringify({ email: 'margaret@example.com', password }),
    });
    const admin = sessionCookie(signIn.headers['set-cookie']);
    const grace = await signUp(api.adapter, {
      name: 'Grace',
      email: 'grace@example.com',
      password,
    });
    const send = (cookie: string, method: 'PATCH' | 'PUT' | 'POST', url: string, body: unknown) =>
      api.adapter.inject({
        method,
        url,
        headers: { ...WEB_JSON_HEADERS, cookie },
        payload: JSON.stringify(body),
      });

    await send(grace, 'PATCH', '/v1/users/me', { name: 'Grace Hopper' });
    expect(await cachedUser(grace)).toMatchObject({ name: 'Grace Hopper' });

    const graceId = userSchema.parse(
      (
        await api.adapter.inject({ method: 'GET', url: '/v1/users/me', headers: { cookie: grace } })
      ).json(),
    ).id;
    await send(admin, 'PUT', '/v1/users/role', { userIds: [graceId], role: 'admin' });
    expect(await cachedUser(grace)).toMatchObject({ role: 'admin' });

    await send(admin, 'POST', '/v1/users/ban', { userIds: [graceId] });
    expect(await cachedUser(grace)).toBeUndefined();
    const me = await api.adapter.inject({
      method: 'GET',
      url: '/v1/users/me',
      headers: { cookie: grace },
    });
    expect(me.statusCode).toBe(401);
  });

  describe('profile images in RustFS', () => {
    let cookie = '';

    async function signUpload(): Promise<ImageUpload> {
      const response = await api.adapter.inject({
        method: 'POST',
        url: '/v1/users/me/image/upload',
        headers: { ...WEB_JSON_HEADERS, cookie },
        payload: JSON.stringify({ contentType: 'image/png', contentLength: png.length }),
      });
      expect(response.statusCode).toBe(200);
      return imageUploadSchema.parse(response.json());
    }

    const put = (upload: ImageUpload, headers: Record<string, string> = upload.headers) =>
      fetch(upload.url, { method: upload.method, headers, body: png });

    async function setImage(): Promise<{ key: string; url: URL }> {
      const upload = await signUpload();
      const stored = await put(upload);
      expect(stored.status).toBe(200);

      const confirmed = await api.adapter.inject({
        method: 'PUT',
        url: '/v1/users/me/image',
        headers: { ...WEB_JSON_HEADERS, cookie },
        payload: JSON.stringify({ key: upload.key }),
      });
      expect(confirmed.statusCode).toBe(200);
      return { key: upload.key, url: new URL(userSchema.parse(confirmed.json()).image ?? '') };
    }

    beforeAll(async () => {
      cookie = await signUp(api.adapter, {
        name: 'Hedy Lamarr',
        email: 'hedy@example.com',
        password: 'frequency-hopping-password',
      });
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

      const refused = await preflight(UNTRUSTED_ORIGIN);
      expect(refused.headers.get('access-control-allow-origin')).toBeNull();
    });

    it('refuses an upload whose headers do not match the signature', async () => {
      const upload = await signUpload();

      const tampered = await put(upload, { ...upload.headers, 'content-type': 'image/jpeg' });

      expect(tampered.status).toBe(403);
      expect(await api.app.get(StorageDisk).exists(upload.key)).toBe(false);
    });

    it('uploads, sets, serves, replaces and removes the image', async () => {
      const storage = api.app.get(StorageDisk);

      const first = await setImage();
      const served = await api.adapter.inject({ method: 'GET', url: first.url.pathname });
      expect(served.statusCode).toBe(200);
      expect(served.headers['content-type']).toBe('image/png');
      expect(served.rawPayload.equals(png)).toBe(true);

      const second = await setImage();
      expect(second.key).not.toBe(first.key);
      expect(await storage.exists(first.key)).toBe(false);
      expect(await storage.exists(second.key)).toBe(true);
      const replaced = await api.adapter.inject({ method: 'GET', url: first.url.pathname });
      expect(replaced.statusCode).toBe(404);

      const removed = await api.adapter.inject({
        method: 'DELETE',
        url: '/v1/users/me/image',
        headers: { origin: WEB_ORIGIN, cookie },
      });
      expect(removed.statusCode).toBe(200);
      expect(userSchema.parse(removed.json()).image).toBeNull();
      expect(await storage.exists(second.key)).toBe(false);
    });
  });

  // PGlite runs one statement at a time, so only a server shows two instances racing for a lock.
  // The store runs on the server's clock: the cases about expiry wait for real.
  describe('locks', () => {
    it.concurrent.each(
      lockStoreContract(() => api.app.get(LocksStoreService), { concurrent: true }),
    )('$name', async ({ run }) => {
      await expect(run()).resolves.toBeUndefined();
    });
  });
});

import { getDrizzleToken } from '@nestjs/drizzle';
import { SchedulerRegistry } from '@nestjs/schedule';
import { StorageDisk } from '@nestjs/storage';
import { eq } from 'drizzle-orm';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import {
  apiErrorSchema,
  ERROR_CODES,
  POST_COVER_MAX_BYTES,
  postCoverUploadSchema,
  postPageSchema,
  postSchema,
  type Post,
} from '@stack88/schemas';

import { IMAGE_UNUSED_AFTER_MS } from '../../../core/storage/image-uploads.constants.js';
import type { DrizzleDb } from '../../../database/database.types.js';
import { users } from '../../../database/schema/users.js';
import { createInMemoryTestApp } from '../../../test/test-app.factory.js';
import type { TestApp, TestUser } from '../../../test/test-app.types.js';
import { signUp } from '../../../test/test-auth.utils.js';
import { PNG_HEX, WEB_JSON_HEADERS } from '../../../test/test.constants.js';
import { DELETE_UNUSED_POST_COVERS_JOB } from './post-covers.constants.js';

const PASSWORD = 'super-secure-password';
const people = {
  admin: { name: 'Margaret Hamilton', email: 'margaret@example.com', password: PASSWORD },
  ada: { name: 'Ada Lovelace', email: 'ada@example.com', password: PASSWORD },
  grace: { name: 'Grace Hopper', email: 'grace@example.com', password: PASSWORD },
} satisfies Record<string, TestUser>;
const png = Buffer.from(PNG_HEX, 'hex');

type Person = keyof typeof people;

describe('Post covers (e2e)', () => {
  let api: TestApp;
  let storage: StorageDisk;
  const cookies: Partial<Record<Person, string>> = {};

  const send = (
    who: Person | 'anyone',
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
    url: string,
    payload?: unknown,
  ) =>
    api.adapter.inject({
      method,
      url,
      headers: {
        ...WEB_JSON_HEADERS,
        ...(who === 'anyone' ? {} : { cookie: cookies[who] ?? '' }),
      },
      ...(payload === undefined ? {} : { payload: JSON.stringify(payload) }),
    });

  // Stores the file where the browser's PUT to the presigned URL would.
  async function uploadCover(who: Person): Promise<string> {
    const response = await send(who, 'POST', '/v1/posts/covers/upload', {
      contentType: 'image/png',
      contentLength: png.length,
    });
    expect(response.statusCode).toBe(200);
    const { key } = postCoverUploadSchema.parse(response.json());
    await storage.put(key, png, { contentType: 'image/png' });
    return key;
  }

  async function write(who: Person, payload: Record<string, unknown>): Promise<Post> {
    const response = await send(who, 'POST', '/v1/posts', payload);
    expect(response.statusCode).toBe(201);
    return postSchema.parse(response.json());
  }

  const edit = (who: Person, post: Post, payload: unknown) =>
    send(who, 'PATCH', `/v1/posts/${post.id}`, payload);

  beforeAll(async () => {
    api = await createInMemoryTestApp();
    storage = api.app.get(StorageDisk);
    for (const who of Object.keys(people) as Person[]) {
      cookies[who] = await signUp(api.adapter, people[who]);
    }
    await api.app
      .get<DrizzleDb>(getDrizzleToken())
      .update(users)
      .set({ role: 'admin' })
      .where(eq(users.email, people.admin.email));

    return api.close;
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('signs uploads only for a session, a raster image and a size within the cap', async () => {
    const sign = (who: Person | 'anyone', contentType: string, contentLength: number) =>
      send(who, 'POST', '/v1/posts/covers/upload', { contentType, contentLength });

    expect((await sign('anyone', 'image/png', 10)).statusCode).toBe(401);
    expect((await sign('ada', 'image/svg+xml', 10)).statusCode).toBe(400);
    expect((await sign('ada', 'image/png', POST_COVER_MAX_BYTES + 1)).statusCode).toBe(400);
  });

  it('saves a cover with a new post and serves it to anyone', async () => {
    const key = await uploadCover('ada');
    const post = await write('ada', {
      title: 'With a cover',
      status: 'published',
      cover: { key, alt: 'A brass engine' },
    });
    expect(post.cover).toMatchObject({ key, alt: 'A brass engine' });

    const served = await send('anyone', 'GET', new URL(post.cover?.url ?? '').pathname);
    expect(served.statusCode).toBe(200);
    expect(served.headers['content-type']).toBe('image/png');
    expect(served.headers['cache-control']).toContain('immutable');
    expect(served.rawPayload.equals(png)).toBe(true);

    const page = await send('anyone', 'GET', '/v1/posts?q=with+a+cover');
    expect(postPageSchema.parse(page.json()).items[0]?.cover).toEqual(post.cover);
  });

  it('keeps the cover through other edits, then replaces and removes it with its file', async () => {
    const first = await uploadCover('ada');
    const post = await write('ada', { title: 'Changing covers', cover: { key: first, alt: '' } });

    const retitled = await edit('ada', post, { title: 'Changed covers' });
    expect(postSchema.parse(retitled.json()).cover?.key).toBe(first);

    const described = await edit('ada', post, { cover: { key: first, alt: 'A loom' } });
    expect(postSchema.parse(described.json()).cover).toMatchObject({ key: first, alt: 'A loom' });
    expect(await storage.exists(first)).toBe(true);

    const second = await uploadCover('ada');
    const replaced = await edit('ada', post, { cover: { key: second, alt: '' } });
    expect(postSchema.parse(replaced.json()).cover).toMatchObject({ key: second, alt: '' });
    expect(await storage.exists(first)).toBe(false);

    const removed = await edit('ada', post, { cover: null });
    expect(postSchema.parse(removed.json()).cover).toBeNull();
    expect(await storage.exists(second)).toBe(false);
  });

  it('refuses a cover someone else uploaded, one never sent, and one another post has', async () => {
    const graces = await uploadCover('grace');
    const stolen = await send('ada', 'POST', '/v1/posts', {
      title: 'Borrowed',
      cover: { key: graces, alt: '' },
    });
    expect(stolen.statusCode).toBe(403);

    const key = await uploadCover('ada');
    await storage.delete(key);
    const missing = await send('ada', 'POST', '/v1/posts', {
      title: 'Never sent',
      cover: { key, alt: '' },
    });
    expect(missing.statusCode).toBe(400);
    expect(apiErrorSchema.parse(missing.json()).errorCode).toBe(ERROR_CODES.COVER_NOT_FOUND);

    const shared = await uploadCover('ada');
    await write('ada', { title: 'Has it', cover: { key: shared, alt: '' } });
    const second = await send('ada', 'POST', '/v1/posts', {
      title: 'Wants it too',
      cover: { key: shared, alt: '' },
    });
    expect(second.statusCode).toBe(400);
    expect(apiErrorSchema.parse(second.json()).errorCode).toBe(ERROR_CODES.COVER_NOT_FOUND);
    expect(await storage.exists(shared)).toBe(true);
  });

  it('lets an admin edit a post without breaking its cover, or give it a new one', async () => {
    const key = await uploadCover('ada');
    const post = await write('ada', {
      title: 'Moderated cover',
      status: 'published',
      cover: { key, alt: 'A bridge' },
    });

    const kept = await edit('admin', post, { title: 'Moderated', cover: { key, alt: 'A dam' } });
    expect(postSchema.parse(kept.json()).cover).toMatchObject({ key, alt: 'A dam' });
    expect(await storage.exists(key)).toBe(true);

    const admins = await uploadCover('admin');
    const replaced = await edit('admin', post, { cover: { key: admins, alt: '' } });
    expect(replaced.statusCode).toBe(200);

    const authorEdit = await edit('ada', post, { cover: { key: admins, alt: 'Fine by me' } });
    expect(postSchema.parse(authorEdit.json()).cover).toMatchObject({ key: admins });
  });

  it('deletes the cover with its post, and still answers when the file cannot be', async () => {
    const key = await uploadCover('ada');
    const post = await write('ada', { title: 'Short-lived', cover: { key, alt: '' } });
    expect((await send('ada', 'DELETE', `/v1/posts/${post.id}`)).statusCode).toBe(200);
    expect(await storage.exists(key)).toBe(false);

    const stuck = await uploadCover('ada');
    const other = await write('ada', { title: 'Stuck file', cover: { key: stuck, alt: '' } });
    vi.spyOn(storage, 'delete').mockRejectedValue(new Error('bucket unreachable'));
    expect((await send('ada', 'DELETE', `/v1/posts/${other.id}`)).statusCode).toBe(200);
  });

  it('deletes covers no post has a day later, drafts’ and admins’ covers excluded', async () => {
    const tick = () =>
      api.app.get(SchedulerRegistry).getCronJob(DELETE_UNUSED_POST_COVERS_JOB).fireOnTick();
    const abandoned = await uploadCover('ada');
    const drafted = await uploadCover('ada');
    const moderated = await uploadCover('admin');
    const avatar = `avatars/${abandoned.split('/').slice(1).join('/')}`;
    await storage.put(avatar, png, { contentType: 'image/png' });
    await write('ada', { title: 'Draft with cover', cover: { key: drafted, alt: '' } });
    const post = await write('ada', { title: 'Admin cover', status: 'published' });
    await edit('admin', post, { cover: { key: moderated, alt: '' } });

    await tick();
    expect(await storage.exists(abandoned)).toBe(true);

    vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + IMAGE_UNUSED_AFTER_MS + 1000 });
    await Promise.all([tick(), tick()]);
    expect(await storage.exists(abandoned)).toBe(false);
    for (const key of [drafted, moderated, avatar]) {
      expect(await storage.exists(key)).toBe(true);
    }
  });
});

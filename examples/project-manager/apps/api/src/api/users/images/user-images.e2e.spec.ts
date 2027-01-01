import { SchedulerRegistry } from '@nestjs/schedule';
import { StorageDisk } from '@nestjs/storage';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import {
  ERROR_CODES,
  imageUploadSchema,
  USER_IMAGE_MAX_BYTES,
  userSchema,
} from '@project-manager/schemas';

import { IMAGE_UNUSED_AFTER_MS } from '../../../core/storage/image-uploads.constants.js';
import { createInMemoryTestApp } from '../../../test/test-app.factory.js';
import type { TestApp } from '../../../test/test-app.types.js';
import { signUp } from '../../../test/test-auth.utils.js';
import {
  IN_MEMORY_BUCKET_URL,
  PNG_HEX,
  WEB_JSON_HEADERS,
  WEB_ORIGIN,
} from '../../../test/test.constants.js';
import { DELETE_UNUSED_USER_IMAGES_JOB } from './user-images.constants.js';

const png = Buffer.from(PNG_HEX, 'hex');

describe('Profile images (e2e)', () => {
  let api: TestApp;
  let cookie = '';

  const requestUpload = (payload: unknown, headers: Record<string, string> = { cookie }) =>
    api.adapter.inject({
      method: 'POST',
      url: '/v1/users/me/image/upload',
      headers: { ...WEB_JSON_HEADERS, ...headers },
      payload: JSON.stringify(payload),
    });

  const confirm = (key: string) =>
    api.adapter.inject({
      method: 'PUT',
      url: '/v1/users/me/image',
      headers: { ...WEB_JSON_HEADERS, cookie },
      payload: JSON.stringify({ key }),
    });

  // Stores the file where the browser's PUT to the presigned URL would.
  async function uploadPng(): Promise<string> {
    const response = await requestUpload({ contentType: 'image/png', contentLength: png.length });
    expect(response.statusCode).toBe(200);
    const upload = imageUploadSchema.parse(response.json());
    expect(upload.url.startsWith(`${IN_MEMORY_BUCKET_URL}?`)).toBe(true);
    expect(upload.headers).toMatchObject({ 'content-type': 'image/png' });
    await api.app.get(StorageDisk).put(upload.key, png, { contentType: 'image/png' });
    return upload.key;
  }

  beforeAll(async () => {
    api = await createInMemoryTestApp();
    cookie = await signUp(api.adapter, {
      name: 'Hedy Lamarr',
      email: 'hedy@example.com',
      password: 'frequency-hopping-password',
    });
    return api.close;
  });

  afterEach(() => {
    vi.useRealTimers();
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
    const first = await confirm(await uploadPng());
    expect(first.statusCode).toBe(200);
    const firstUrl = new URL(userSchema.parse(first.json()).image ?? '');

    const me = await api.adapter.inject({
      method: 'GET',
      url: '/v1/users/me',
      headers: { cookie },
    });
    expect(userSchema.parse(me.json()).image).toBe(firstUrl.href);

    const served = await api.adapter.inject({ method: 'GET', url: firstUrl.pathname });
    expect(served.statusCode).toBe(200);
    expect(served.headers['content-type']).toBe('image/png');
    expect(served.headers['cache-control']).toContain('immutable');
    expect(served.rawPayload.equals(png)).toBe(true);

    const second = await confirm(await uploadPng());
    expect(second.statusCode).toBe(200);
    expect(userSchema.parse(second.json()).image).not.toBe(firstUrl.href);

    const replaced = await api.adapter.inject({ method: 'GET', url: firstUrl.pathname });
    expect(replaced.statusCode).toBe(404);
  });

  it('removes the image and its file', async () => {
    const set = await confirm(await uploadPng());
    const imageUrl = new URL(userSchema.parse(set.json()).image ?? '');

    const removed = await api.adapter.inject({
      method: 'DELETE',
      url: '/v1/users/me/image',
      headers: { origin: WEB_ORIGIN, cookie },
    });
    expect(removed.statusCode).toBe(200);
    expect(userSchema.parse(removed.json()).image).toBeNull();

    const served = await api.adapter.inject({ method: 'GET', url: imageUrl.pathname });
    expect(served.statusCode).toBe(404);
  });

  it('deletes an upload nobody confirmed, a day later', async () => {
    const storage = api.app.get(StorageDisk);
    const tick = () =>
      api.app.get(SchedulerRegistry).getCronJob(DELETE_UNUSED_USER_IMAGES_JOB).fireOnTick();
    const abandoned = await uploadPng();
    const confirmed = await uploadPng();
    expect((await confirm(confirmed)).statusCode).toBe(200);

    await tick();
    expect(await storage.exists(abandoned)).toBe(true);

    vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + IMAGE_UNUSED_AFTER_MS + 1000 });
    await tick();
    expect(await storage.exists(abandoned)).toBe(false);
    expect(await storage.exists(confirmed)).toBe(true);
  });

  it('serves a full page of avatars without running into the rate limit', async () => {
    const url =
      '/v1/users/5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13/image/0b4cbe4e-3f0e-4b8a-9f43-1d2c3b4a5e6f.png';
    const statuses = new Set<number>();

    for (let request = 0; request < 150; request += 1) {
      const served = await api.adapter.inject({ method: 'GET', url });
      statuses.add(served.statusCode);
    }

    expect([...statuses]).toEqual([404]);
  });
});

import { StorageDisk } from '@nestjs/storage';
import { beforeAll, describe, expect, it } from 'vitest';

import {
  ERROR_CODES,
  USER_IMAGE_MAX_BYTES,
  userImageUploadSchema,
  userSchema,
} from '@stack88/schemas';

import { createInMemoryTestApp } from '../../test/test-app.factory.js';
import type { TestApp } from '../../test/test-app.types.js';
import { signUp } from '../../test/test-auth.utils.js';
import {
  IN_MEMORY_BUCKET_URL,
  PNG_HEX,
  SESSION_COOKIE_PATTERN,
  WEB_JSON_HEADERS,
  WEB_ORIGIN,
} from '../../test/test.constants.js';

const png = Buffer.from(PNG_HEX, 'hex');

describe('Users (e2e)', () => {
  let api: TestApp;

  beforeAll(async () => {
    api = await createInMemoryTestApp();
    return api.close;
  });

  it('protects /v1/users/me and returns the signed-in user after sign-up', async () => {
    const anonymous = await api.adapter.inject({ method: 'GET', url: '/v1/users/me' });
    expect(anonymous.statusCode).toBe(401);

    const cookie = await signUp(api.adapter, {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'super-secure-password',
    });
    expect(cookie).toMatch(SESSION_COOKIE_PATTERN);

    const me = await api.adapter.inject({
      method: 'GET',
      url: '/v1/users/me',
      headers: { cookie },
    });
    expect(me.statusCode).toBe(200);
    expect(userSchema.parse(me.json())).toMatchObject({
      email: 'ada@example.com',
      name: 'Ada Lovelace',
      role: 'user',
    });
  });

  describe('profile images', () => {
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
      const upload = userImageUploadSchema.parse(response.json());
      expect(upload.url.startsWith(`${IN_MEMORY_BUCKET_URL}?`)).toBe(true);
      expect(upload.headers).toMatchObject({ 'content-type': 'image/png' });
      await api.app.get(StorageDisk).put(upload.key, png, { contentType: 'image/png' });
      return upload.key;
    }

    beforeAll(async () => {
      cookie = await signUp(api.adapter, {
        name: 'Hedy Lamarr',
        email: 'hedy@example.com',
        password: 'frequency-hopping-password',
      });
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
  });
});

import { randomUUID } from 'node:crypto';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InMemoryDisk, StorageDisk } from '@nestjs/storage';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { USER_IMAGE_MAX_BYTES } from '@stack88/schemas';

import { appConfig } from '../../../config/configs/app.config.js';
import type { SessionUser } from '../../../core/auth/auth.types.js';
import type { UserRecord } from '../../../database/database.types.js';
import { UsersService } from '../users.service.js';
import { UserImagesService } from './user-images.service.js';

const BASE_URL = 'http://localhost:3000';
const BUCKET_URL = 'http://localhost:9000/stack88';
const USER_ID = '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13';
const FILE_NAME = '0b8e8a0e-4f3a-4c1e-9a52-3f0d2b7c9e11.png';
const KEY = `avatars/${USER_ID}/${FILE_NAME}`;
const PREVIOUS_KEY = `avatars/${USER_ID}/9d1c2b3a-4e5f-4a6b-8c7d-0e1f2a3b4c5d.jpg`;

const user: SessionUser = {
  id: USER_ID,
  email: 'ada@example.com',
  name: 'Ada Lovelace',
  emailVerified: true,
  image: null,
  role: 'user',
  createdAt: new Date('2026-08-25T10:00:00.000Z'),
  updatedAt: new Date('2026-08-25T10:00:00.000Z'),
};

const record: UserRecord = {
  ...user,
  image: null,
  role: 'user',
  banned: false,
  banReason: null,
  banExpires: null,
  twoFactorEnabled: false,
};

describe('UserImagesService', () => {
  let storage: InMemoryDisk;
  let updateUser: ReturnType<typeof vi.fn<UsersService['update']>>;
  let imagesById: ReturnType<typeof vi.fn<UsersService['imagesById']>>;
  let service: UserImagesService;

  beforeEach(async () => {
    storage = new InMemoryDisk({
      signedUrls: { baseUrl: BUCKET_URL, keys: ['k'.repeat(32)] },
    });
    updateUser = vi.fn<UsersService['update']>((_id, patch) =>
      Promise.resolve({ ...record, ...patch }),
    );
    imagesById = vi.fn<UsersService['imagesById']>(() =>
      Promise.resolve(new Map<string, string | null>()),
    );
    const moduleRef = await Test.createTestingModule({
      providers: [
        UserImagesService,
        { provide: StorageDisk, useValue: storage },
        { provide: UsersService, useValue: { update: updateUser, imagesById } },
        { provide: appConfig.KEY, useValue: { publicUrl: BASE_URL } },
      ],
    }).compile();
    service = moduleRef.get(UserImagesService);
  });

  it('signs an upload under a key it picks in the user’s folder', async () => {
    const upload = await service.createUpload(USER_ID, {
      contentType: 'image/webp',
      contentLength: 2048,
    });

    expect(upload.key).toMatch(new RegExp(`^avatars/${USER_ID}/[0-9a-f-]{36}\\.webp$`));
    expect(upload.method).toBe('PUT');
    expect(upload.headers).toMatchObject({ 'content-type': 'image/webp' });
    expect(upload.url.startsWith(BUCKET_URL)).toBe(true);
    expect(Date.parse(upload.expiresAt)).toBeGreaterThan(Date.now());
  });

  it('sets the image to a stable API URL and deletes the one it replaces', async () => {
    await storage.put(KEY, Buffer.from('png'), { contentType: 'image/png' });
    await storage.put(PREVIOUS_KEY, Buffer.from('jpg'), { contentType: 'image/jpeg' });
    const previousUrl = `${BASE_URL}/v1/users/${USER_ID}/image/${PREVIOUS_KEY.split('/').at(-1)}`;

    const updated = await service.update({ ...user, image: previousUrl }, KEY);

    expect(updateUser).toHaveBeenCalledWith(USER_ID, {
      image: `${BASE_URL}/v1/users/${USER_ID}/image/${FILE_NAME}`,
    });
    expect(updated.image).toBe(`${BASE_URL}/v1/users/${USER_ID}/image/${FILE_NAME}`);
    expect(storage.keys()).toEqual([KEY]);
  });

  it('leaves an image it did not issue alone', async () => {
    await storage.put(KEY, Buffer.from('png'), { contentType: 'image/png' });

    await service.update({ ...user, image: 'https://lh3.example.com/a/photo.jpg' }, KEY);

    expect(storage.keys()).toEqual([KEY]);
  });

  it('refuses a key outside the user’s folder', async () => {
    const otherKey = `avatars/1e2d3c4b-5a69-4788-97a6-b5c4d3e2f100/${FILE_NAME}`;
    await storage.put(otherKey, Buffer.from('png'), { contentType: 'image/png' });

    await expect(service.update(user, otherKey)).rejects.toBeInstanceOf(ForbiddenException);
    await expect(service.update(user, `${KEY}/../x.png`)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(updateUser).not.toHaveBeenCalled();
  });

  it('answers 404 when nothing was uploaded under the key', async () => {
    await expect(service.update(user, KEY)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('deletes and refuses a stored file that is not an image or too large', async () => {
    await storage.put(KEY, Buffer.from('<svg/>'), { contentType: 'image/svg+xml' });
    await expect(service.update(user, KEY)).rejects.toBeInstanceOf(BadRequestException);

    await storage.put(KEY, Buffer.alloc(USER_IMAGE_MAX_BYTES + 1), { contentType: 'image/png' });
    await expect(service.update(user, KEY)).rejects.toBeInstanceOf(BadRequestException);

    expect(storage.keys()).toEqual([]);
    expect(updateUser).not.toHaveBeenCalled();
  });

  it('clears the image and deletes the file it pointed to', async () => {
    await storage.put(KEY, Buffer.from('png'), { contentType: 'image/png' });
    const image = `${BASE_URL}/v1/users/${USER_ID}/image/${FILE_NAME}`;

    const updated = await service.remove({ ...user, image });

    expect(updateUser).toHaveBeenCalledWith(USER_ID, { image: null });
    expect(updated.image).toBeNull();
    expect(storage.keys()).toEqual([]);
  });

  it('deletes old files no user points at, and nothing else', async () => {
    const foreignKeys = ['avatars/readme.txt', `avatars/${USER_ID}/photo.png`, 'exports/a.png'];
    for (const key of [KEY, PREVIOUS_KEY, ...foreignKeys]) {
      await storage.put(key, Buffer.from('png'));
    }
    // Saved before API_PUBLIC_URL moved to another host.
    const image = `https://old.example.com/v1/users/${USER_ID}/image/${FILE_NAME}`;
    imagesById.mockResolvedValue(new Map([[USER_ID, image]]));

    expect(await service.deleteUnused(new Date(0))).toBe(0);
    expect(await service.deleteUnused(new Date(Date.now() + 1000))).toBe(1);
    expect(storage.keys().toSorted()).toEqual([KEY, ...foreignKeys].toSorted());
  });

  it('reads every page of the listing while deleting from it', async () => {
    const count = 1001;
    for (let file = 0; file < count; file += 1) {
      await storage.put(`avatars/${USER_ID}/${randomUUID()}.png`, Buffer.from('png'));
    }

    expect(await service.deleteUnused(new Date(Date.now() + 1000))).toBe(count);
    expect(storage.keys()).toEqual([]);
  });

  it('clears an image it did not issue without touching storage', async () => {
    await storage.put(KEY, Buffer.from('png'), { contentType: 'image/png' });

    await service.remove({ ...user, image: 'https://lh3.example.com/a/photo.jpg' });

    expect(updateUser).toHaveBeenCalledWith(USER_ID, { image: null });
    expect(storage.keys()).toEqual([KEY]);
  });
});

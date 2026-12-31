import { randomUUID } from 'node:crypto';
import { BadRequestException } from '@nestjs/common';
import { InMemoryDisk, StorageDisk } from '@nestjs/storage';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ImageUploadsService } from './image-uploads.service.js';
import type { UnusedImagesOptions } from './image-uploads.types.js';

const BUCKET_URL = 'http://localhost:9000/project-manager';
const OWNER_ID = '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13';
const KEY = `photos/${OWNER_ID}/0b8e8a0e-4f3a-4c1e-9a52-3f0d2b7c9e11.png`;
const OTHER_KEY = `photos/${OWNER_ID}/9d1c2b3a-4e5f-4a6b-8c7d-0e1f2a3b4c5d.jpg`;
const MAX_BYTES = 1024;

describe('ImageUploadsService', () => {
  let storage: InMemoryDisk;
  let service: ImageUploadsService;
  const findUsedKeys = vi.fn<UnusedImagesOptions['findUsedKeys']>();

  const deleteUnused = (uploadedBefore: Date) =>
    service.deleteUnused({ folder: 'photos', uploadedBefore, findUsedKeys });
  const soon = () => new Date(Date.now() + 1000);

  beforeEach(async () => {
    storage = new InMemoryDisk({ signedUrls: { baseUrl: BUCKET_URL, keys: ['k'.repeat(32)] } });
    findUsedKeys.mockReset().mockResolvedValue([]);
    const moduleRef = await Test.createTestingModule({
      providers: [ImageUploadsService, { provide: StorageDisk, useValue: storage }],
    }).compile();
    service = moduleRef.get(ImageUploadsService);
  });

  it('signs an upload under a key it picks in the owner’s folder', async () => {
    const upload = await service.sign('photos', OWNER_ID, {
      contentType: 'image/webp',
      contentLength: 512,
    });

    expect(upload.key).toMatch(new RegExp(`^photos/${OWNER_ID}/[0-9a-f-]{36}\\.webp$`));
    expect(upload.method).toBe('PUT');
    expect(upload.headers).toMatchObject({ 'content-type': 'image/webp' });
    expect(upload.url.startsWith(BUCKET_URL)).toBe(true);
    expect(Date.parse(upload.expiresAt)).toBeGreaterThan(Date.now());
  });

  it('accepts an uploaded image and says when there is none', async () => {
    expect(await service.accept(KEY, MAX_BYTES)).toBe(false);

    await storage.put(KEY, Buffer.alloc(MAX_BYTES), { contentType: 'image/png' });
    expect(await service.accept(KEY, MAX_BYTES)).toBe(true);
  });

  it('deletes and refuses a stored file that is not an image or too large', async () => {
    await storage.put(KEY, Buffer.from('<svg/>'), { contentType: 'image/svg+xml' });
    await expect(service.accept(KEY, MAX_BYTES)).rejects.toBeInstanceOf(BadRequestException);

    await storage.put(KEY, Buffer.alloc(MAX_BYTES + 1), { contentType: 'image/png' });
    await expect(service.accept(KEY, MAX_BYTES)).rejects.toBeInstanceOf(BadRequestException);

    expect(storage.keys()).toEqual([]);
  });

  it('does not throw when a leftover file cannot be deleted', async () => {
    vi.spyOn(storage, 'delete').mockRejectedValue(new Error('bucket unreachable'));

    await expect(service.deleteQuietly(KEY)).resolves.toBeUndefined();
  });

  it('deletes old images nothing points at, and no other file', async () => {
    const foreignKeys = ['photos/readme.txt', `photos/${OWNER_ID}/photo.png`, 'exports/a.png'];
    for (const key of [KEY, OTHER_KEY, ...foreignKeys]) {
      await storage.put(key, Buffer.from('png'));
    }
    findUsedKeys.mockResolvedValue([KEY]);

    expect(await deleteUnused(new Date(0))).toBe(0);
    expect(findUsedKeys).not.toHaveBeenCalled();
    expect(await deleteUnused(soon())).toBe(1);
    expect(storage.keys().toSorted()).toEqual([KEY, ...foreignKeys].toSorted());
  });

  it('deletes nothing when it cannot tell what is in use', async () => {
    await storage.put(KEY, Buffer.from('png'));
    findUsedKeys.mockRejectedValue(new Error('database unreachable'));

    await expect(deleteUnused(soon())).rejects.toThrow('database unreachable');
    expect(storage.keys()).toEqual([KEY]);
  });

  it('can run twice at once', async () => {
    await storage.put(KEY, Buffer.from('png'));

    await Promise.all([deleteUnused(soon()), deleteUnused(soon())]);
    expect(storage.keys()).toEqual([]);
  });

  it('reads every page of the listing while deleting from it', async () => {
    const count = 1001;
    for (let file = 0; file < count; file += 1) {
      await storage.put(`photos/${OWNER_ID}/${randomUUID()}.png`, Buffer.from('png'));
    }

    expect(await deleteUnused(soon())).toBe(count);
    expect(storage.keys()).toEqual([]);
  });
});

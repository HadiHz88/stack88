import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { getDrizzleToken } from '@nestjs/drizzle';
import { InMemoryDisk, StorageDisk } from '@nestjs/storage';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { ERROR_CODES, POST_COVER_MAX_BYTES } from '@stack88/schemas';

import { appConfig } from '../../../config/configs/app.config.js';
import { ImageUploadsService } from '../../../core/storage/image-uploads.service.js';
import { PostCoversService } from './post-covers.service.js';

const EDITOR_ID = '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13';
const AUTHOR_ID = '1e2d3c4b-5a69-4788-97a6-b5c4d3e2f100';
const FILE_NAME = '0b8e8a0e-4f3a-4c1e-9a52-3f0d2b7c9e11.png';
const KEY = `covers/${EDITOR_ID}/${FILE_NAME}`;
const AUTHOR_KEY = `covers/${AUTHOR_ID}/${FILE_NAME}`;

describe('PostCoversService', () => {
  let storage: InMemoryDisk;
  let service: PostCoversService;

  const fresh = { editorId: EDITOR_ID, currentKey: null };
  const store = (key: string, size = 8, contentType = 'image/png') =>
    storage.put(key, Buffer.alloc(size), { contentType });

  beforeEach(async () => {
    storage = new InMemoryDisk({
      signedUrls: { baseUrl: 'http://localhost:9000/stack88', keys: ['k'.repeat(32)] },
    });
    const moduleRef = await Test.createTestingModule({
      providers: [
        PostCoversService,
        ImageUploadsService,
        { provide: StorageDisk, useValue: storage },
        { provide: getDrizzleToken(), useValue: {} },
        { provide: appConfig.KEY, useValue: { publicUrl: 'http://localhost:3000' } },
      ],
    }).compile();
    service = moduleRef.get(PostCoversService);
  });

  it('says where the cover will be read once it is uploaded', async () => {
    const upload = await service.createUpload(EDITOR_ID, {
      contentType: 'image/png',
      contentLength: 8,
    });

    expect(upload.key.startsWith(`covers/${EDITOR_ID}/`)).toBe(true);
    expect(upload.publicUrl).toBe(`http://localhost:3000/v1/posts/${upload.key}`);
  });

  it('writes nothing for a cover left out, and clears one set to null', async () => {
    expect(await service.toColumns(undefined, fresh)).toEqual({});
    expect(await service.toColumns(null, fresh)).toEqual({ coverKey: null, coverAlt: '' });
  });

  it('takes an upload from the editor’s own folder', async () => {
    await store(KEY);

    expect(await service.toColumns({ key: KEY, alt: 'A lab' }, fresh)).toEqual({
      coverKey: KEY,
      coverAlt: 'A lab',
    });
  });

  it('refuses a key from anyone else’s folder, even when the file is there', async () => {
    await store(AUTHOR_KEY);

    for (const key of [AUTHOR_KEY, `avatars/${EDITOR_ID}/${FILE_NAME}`, `${KEY}/../x.png`]) {
      await expect(service.toColumns({ key, alt: '' }, fresh)).rejects.toBeInstanceOf(
        ForbiddenException,
      );
    }
  });

  it('keeps the current cover for an admin, leaving its key out of the write', async () => {
    const edit = { editorId: EDITOR_ID, currentKey: AUTHOR_KEY };

    expect(await service.toColumns({ key: AUTHOR_KEY, alt: 'Clearer' }, edit)).toEqual({
      coverAlt: 'Clearer',
    });
  });

  it('asks for a new upload when the file is gone', async () => {
    const saving = service.toColumns({ key: KEY, alt: '' }, fresh);

    await expect(saving).rejects.toBeInstanceOf(BadRequestException);
    await expect(saving).rejects.toMatchObject({ errorCode: ERROR_CODES.COVER_NOT_FOUND });
  });

  it('refuses a stored file over the cap', async () => {
    await store(KEY, POST_COVER_MAX_BYTES + 1);

    await expect(service.toColumns({ key: KEY, alt: '' }, fresh)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(storage.keys()).toEqual([]);
  });
});

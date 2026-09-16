import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { beforeEach, describe, expect, it } from 'vitest';

import { LocalStorageService } from './local-storage.service.js';

const REQUEST = { key: 'probe/hello.txt', contentType: 'text/plain', contentLength: 10 };

const BODY = 'round trip';

function tokenOf(url: string): string {
  return new URL(url).searchParams.get('token') ?? '';
}

describe('LocalStorageService uploads', () => {
  let storage: LocalStorageService;
  let directory: string;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'monostack-storage-'));
    storage = new LocalStorageService({
      directory,
      baseUrl: 'http://localhost:3000/storage',
      uploadUrl: 'http://localhost:3000/storage/upload',
    });
  });

  it('grants an upload the client can complete', async () => {
    const target = await storage.getUploadUrl(REQUEST);

    expect(target.key).toBe(REQUEST.key);
    expect(target.headers).toEqual({ 'Content-Type': 'text/plain', 'Content-Length': '10' });

    const key = await storage.completeUpload(tokenOf(target.url), Readable.from(BODY), 10);

    expect(key).toBe(REQUEST.key);
    await expect(readFile(join(directory, REQUEST.key), 'utf8')).resolves.toBe(BODY);
  });

  it('spends a grant on first use, so a leaked url cannot be replayed', async () => {
    const token = tokenOf((await storage.getUploadUrl(REQUEST)).url);

    await storage.completeUpload(token, Readable.from(BODY), 10);

    await expect(storage.completeUpload(token, Readable.from(BODY), 10)).resolves.toBeUndefined();
  });

  it('refuses a token that was never granted', async () => {
    await expect(
      storage.completeUpload('made-up', Readable.from(BODY), 10),
    ).resolves.toBeUndefined();
  });

  it('refuses a body of a size other than the one granted', async () => {
    const token = tokenOf((await storage.getUploadUrl(REQUEST)).url);

    await expect(storage.completeUpload(token, Readable.from(BODY), 99)).resolves.toBeUndefined();
  });

  it('cuts off a body that outgrows what Content-Length claimed', async () => {
    const token = tokenOf((await storage.getUploadUrl(REQUEST)).url);

    await expect(
      storage.completeUpload(token, Readable.from('far more than ten bytes'), 10),
    ).rejects.toThrow(/exceeded its granted size/);

    await expect(readFile(join(directory, REQUEST.key), 'utf8')).rejects.toThrow(/ENOENT/);
  });

  it('refuses to grant an upload for a traversing key', async () => {
    await expect(storage.getUploadUrl({ ...REQUEST, key: '../escape' })).rejects.toThrow(
      /Unsafe storage key/,
    );
  });
});

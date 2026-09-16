import { randomUUID } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { Transform, type Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

import { assertSafeStorageKey } from './storage.key.js';
import { StorageService } from './storage.service.js';
import type { StoredObject, UploadRequest, UploadTarget } from './storage.types.js';

export type LocalStorageOptions = {
  directory: string;
  baseUrl: string;
  uploadUrl: string;
};

const UPLOAD_TTL_IN_MILLISECONDS = 300_000;

type GrantedUpload = UploadRequest & { expiresAt: number };

function enforceSize(limit: number): Transform {
  let seen = 0;

  return new Transform({
    transform(chunk: Buffer, _encoding, callback) {
      seen += chunk.length;

      if (seen > limit) {
        callback(new Error(`Upload exceeded its granted size of ${limit} bytes`));
        return;
      }

      callback(null, chunk);
    },
  });
}

export class LocalStorageService extends StorageService {
  private readonly granted = new Map<string, GrantedUpload>();

  constructor(private readonly options: LocalStorageOptions) {
    super();
  }

  async getUploadUrl(request: UploadRequest): Promise<UploadTarget> {
    assertSafeStorageKey(request.key);
    this.dropExpiredGrants();

    const token = randomUUID();
    const expiresAt = Date.now() + UPLOAD_TTL_IN_MILLISECONDS;

    this.granted.set(token, { ...request, expiresAt });

    return {
      key: request.key,
      url: `${this.options.uploadUrl}?token=${token}`,
      headers: {
        'Content-Type': request.contentType,
        'Content-Length': String(request.contentLength),
      },
      expiresAt: new Date(expiresAt).toISOString(),
    };
  }

  /**
   * Takes the bytes a granted upload was promised and returns the key they
   * landed under, or `undefined` when the grant is spent, expired or does not
   * match. Grants are single use, so a leaked URL cannot be replayed.
   */
  async completeUpload(
    token: string,
    body: Readable,
    contentLength: number,
  ): Promise<string | undefined> {
    const grant = this.granted.get(token);

    this.granted.delete(token);

    if (
      grant === undefined ||
      grant.expiresAt < Date.now() ||
      grant.contentLength !== contentLength
    ) {
      return undefined;
    }

    const path = this.resolveKey(grant.key);

    await mkdir(dirname(path), { recursive: true });

    try {
      // Content-Length is only the client's word for it, so the stream is cut
      // off at the granted size rather than trusted to stop there.
      await pipeline(body, enforceSize(grant.contentLength), createWriteStream(path));
    } catch (error) {
      await rm(path, { force: true });
      throw error;
    }

    return grant.key;
  }

  // The declared content type is dropped: the static handler serving these
  // files derives it from the extension instead.
  async put({ key, body }: StoredObject): Promise<void> {
    const path = this.resolveKey(key);

    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, body);
  }

  async getUrl(key: string): Promise<string> {
    assertSafeStorageKey(key);

    return `${this.options.baseUrl}/${key}`;
  }

  async delete(key: string): Promise<void> {
    await rm(this.resolveKey(key), { force: true });
  }

  private dropExpiredGrants(): void {
    const now = Date.now();

    for (const [token, grant] of this.granted) {
      if (grant.expiresAt < now) {
        this.granted.delete(token);
      }
    }
  }

  private resolveKey(key: string): string {
    assertSafeStorageKey(key);

    return resolve(this.options.directory, key);
  }
}

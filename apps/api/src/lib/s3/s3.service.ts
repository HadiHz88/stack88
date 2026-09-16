import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

import { StorageService } from '../../core/storage/storage.service.js';
import type {
  StoredObject,
  UploadRequest,
  UploadTarget,
} from '../../core/storage/storage.types.js';

export type S3Options = {
  bucket: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  endpoint: string | undefined;
};

const READ_URL_TTL_IN_SECONDS = 3600;

const UPLOAD_URL_TTL_IN_SECONDS = 300;

export class S3Service extends StorageService {
  private readonly client: S3Client;

  constructor(private readonly options: S3Options) {
    super();

    this.client = new S3Client({
      region: this.options.region,
      credentials: {
        accessKeyId: this.options.accessKeyId,
        secretAccessKey: this.options.secretAccessKey,
      },
      // R2, MinIO and the other S3-compatible stores are reached through an
      // explicit endpoint, and none of them serve virtual-hosted bucket names.
      ...(this.options.endpoint !== undefined
        ? { endpoint: this.options.endpoint, forcePathStyle: true }
        : {}),
    });
  }

  async getUploadUrl({ key, contentType, contentLength }: UploadRequest): Promise<UploadTarget> {
    // Both headers are signed, so S3 refuses an upload that changes its type or
    // its size — which is what bounds an otherwise open write URL.
    const url = await getSignedUrl(
      this.client,
      new PutObjectCommand({
        Bucket: this.options.bucket,
        Key: key,
        ContentType: contentType,
        ContentLength: contentLength,
      }),
      { expiresIn: UPLOAD_URL_TTL_IN_SECONDS },
    );

    return {
      key,
      url,
      headers: { 'Content-Type': contentType, 'Content-Length': String(contentLength) },
      expiresAt: new Date(Date.now() + UPLOAD_URL_TTL_IN_SECONDS * 1000).toISOString(),
    };
  }

  async put({ key, body, contentType }: StoredObject): Promise<void> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.options.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
      }),
    );
  }

  getUrl(key: string): Promise<string> {
    return getSignedUrl(
      this.client,
      new GetObjectCommand({ Bucket: this.options.bucket, Key: key }),
      { expiresIn: READ_URL_TTL_IN_SECONDS },
    );
  }

  async delete(key: string): Promise<void> {
    await this.client.send(new DeleteObjectCommand({ Bucket: this.options.bucket, Key: key }));
  }
}

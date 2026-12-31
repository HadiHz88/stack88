import { randomUUID } from 'node:crypto';
import { BadRequestException, Injectable, Logger, type StreamableFile } from '@nestjs/common';
import {
  serveFile,
  StorageDisk,
  StorageFileNotFoundError,
  type StorageFile,
  type StorageListEntry,
} from '@nestjs/storage';

import {
  imageContentTypeSchema,
  type ImageUpload,
  type ImageUploadRequest,
} from '@project-manager/schemas';

import {
  IMAGE_CACHE_CONTROL,
  IMAGE_EXTENSIONS,
  IMAGE_UPLOAD_EXPIRES_IN,
} from './image-uploads.constants.js';
import { toImageUpload } from './image-uploads.mapper.js';
import type { StoredImage, UnusedImagesOptions } from './image-uploads.types.js';
import { imageKey, parseImageKey } from './image-uploads.utils.js';

@Injectable()
export class ImageUploadsService {
  private readonly logger = new Logger(ImageUploadsService.name);

  constructor(private readonly storage: StorageDisk) {}

  async sign(
    folder: string,
    ownerId: string,
    { contentType, contentLength }: ImageUploadRequest,
  ): Promise<ImageUpload> {
    const fileName = `${randomUUID()}.${IMAGE_EXTENSIONS[contentType]}`;
    const key = imageKey(folder, { ownerId, fileName });
    const upload = await this.storage.signedUpload(key, {
      contentType,
      contentLength,
      expiresIn: IMAGE_UPLOAD_EXPIRES_IN,
    });

    return toImageUpload(key, upload);
  }

  // False when nothing was uploaded under the key.
  async accept(key: string, maxBytes: number): Promise<boolean> {
    const file = await this.stat(key);

    if (file === null) {
      return false;
    }

    // The signed upload already pins type and length; this guards against a backend that does not.
    if (file.size > maxBytes || !imageContentTypeSchema.safeParse(file.contentType).success) {
      await this.storage.delete(key);
      throw new BadRequestException();
    }

    return true;
  }

  serve(key: string, req: unknown, res: unknown): Promise<StreamableFile | undefined> {
    return serveFile(this.storage, key, {
      req,
      res,
      disposition: 'inline',
      cacheControl: IMAGE_CACHE_CONTROL,
    });
  }

  // For a file whose record is already saved without it: a leftover file costs storage, failing the
  // request would not undo the change.
  async deleteQuietly(key: string): Promise<void> {
    try {
      await this.storage.delete(key);
    } catch (error) {
      this.logger.warn({ message: 'Could not delete an image no longer in use', key, error });
    }
  }

  // Uploads nobody saved, and files left behind when deleting them failed.
  async deleteUnused(options: UnusedImagesOptions): Promise<number> {
    let deleted = 0;
    let cursor: string | undefined;

    do {
      const page = await this.storage.list({ prefix: `${options.folder}/`, cursor });
      const keys = await this.unusedKeys(page.entries, options);

      if (keys.length > 0) {
        await this.storage.delete(keys);
        deleted += keys.length;
      }

      cursor = page.cursor;
    } while (cursor !== undefined);

    return deleted;
  }

  private async unusedKeys(
    files: readonly StorageListEntry[],
    { folder, uploadedBefore, findUsedKeys }: UnusedImagesOptions,
  ): Promise<string[]> {
    const images = files.flatMap(({ key, lastModified }): StoredImage[] => {
      const location = lastModified < uploadedBefore ? parseImageKey(folder, key) : null;
      return location === null ? [] : [{ key, ...location }];
    });

    if (images.length === 0) {
      return [];
    }

    const used = new Set(await findUsedKeys(images));

    return images.filter(({ key }) => !used.has(key)).map(({ key }) => key);
  }

  private async stat(key: string): Promise<StorageFile | null> {
    try {
      return await this.storage.stat(key);
    } catch (error) {
      if (error instanceof StorageFileNotFoundError) {
        return null;
      }

      throw error;
    }
  }
}

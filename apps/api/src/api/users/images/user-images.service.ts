import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  type StreamableFile,
} from '@nestjs/common';
import {
  serveFile,
  StorageDisk,
  StorageFileNotFoundError,
  type StorageFile,
  type StorageListEntry,
} from '@nestjs/storage';

import {
  USER_IMAGE_MAX_BYTES,
  userImageContentTypeSchema,
  type UserImageUpload,
  type UserImageUploadRequest,
} from '@stack88/schemas';

import { appConfig, type AppConfig } from '../../../config/configs/app.config.js';
import type { SessionUser } from '../../../core/auth/auth.types.js';
import type { UserRecord } from '../../../database/database.types.js';
import { UsersService } from '../users.service.js';
import {
  USER_IMAGE_CACHE_CONTROL,
  USER_IMAGE_EXTENSIONS,
  USER_IMAGE_KEY_PREFIX,
  USER_IMAGE_UPLOAD_EXPIRES_IN,
} from './user-images.constants.js';
import { toUserImageUpload } from './user-images.mapper.js';
import type { UserImageParams } from './user-images.types.js';
import {
  isUserImageUrl,
  parseUserImageKey,
  storedUserImageKey,
  userImageFileName,
  userImageKey,
  userImageUrl,
} from './user-images.utils.js';

@Injectable()
export class UserImagesService {
  private readonly logger = new Logger(UserImagesService.name);

  constructor(
    private readonly storage: StorageDisk,
    private readonly users: UsersService,
    @Inject(appConfig.KEY) private readonly config: AppConfig,
  ) {}

  async createUpload(userId: string, request: UserImageUploadRequest): Promise<UserImageUpload> {
    const extension = USER_IMAGE_EXTENSIONS[request.contentType];
    const key = userImageKey(userId, `${randomUUID()}.${extension}`);
    const upload = await this.storage.signedUpload(key, {
      contentType: request.contentType,
      contentLength: request.contentLength,
      expiresIn: USER_IMAGE_UPLOAD_EXPIRES_IN,
    });

    return toUserImageUpload(key, upload);
  }

  async update(user: SessionUser, key: string): Promise<UserRecord> {
    const fileName = userImageFileName(user.id, key);

    if (fileName === null) {
      throw new ForbiddenException();
    }

    const file = await this.stat(key);

    // The signed upload already pins type and length; this guards against a backend that does not.
    if (
      file.size > USER_IMAGE_MAX_BYTES ||
      !userImageContentTypeSchema.safeParse(file.contentType).success
    ) {
      await this.storage.delete(key);
      throw new BadRequestException();
    }

    const previousKey = storedUserImageKey(this.config.publicUrl, user.id, user.image);
    const updated = await this.users.update(user.id, {
      image: userImageUrl(this.config.publicUrl, user.id, fileName),
    });

    if (previousKey !== null && previousKey !== key) {
      await this.deleteQuietly(previousKey);
    }

    return updated;
  }

  async remove(user: SessionUser): Promise<UserRecord> {
    const key = storedUserImageKey(this.config.publicUrl, user.id, user.image);
    const updated = await this.users.update(user.id, { image: null });

    if (key !== null) {
      await this.deleteQuietly(key);
    }

    return updated;
  }

  serve(
    { userId, fileName }: UserImageParams,
    req: unknown,
    res: unknown,
  ): Promise<StreamableFile | undefined> {
    return serveFile(this.storage, userImageKey(userId, fileName), {
      req,
      res,
      disposition: 'inline',
      cacheControl: USER_IMAGE_CACHE_CONTROL,
    });
  }

  // Uploads nobody confirmed, and files left behind when deleting them failed.
  async deleteUnused(uploadedBefore: Date): Promise<number> {
    let deleted = 0;
    let cursor: string | undefined;

    do {
      const page = await this.storage.list({ prefix: `${USER_IMAGE_KEY_PREFIX}/`, cursor });
      const keys = await this.unusedKeys(
        page.entries.filter((file) => file.lastModified < uploadedBefore),
      );

      if (keys.length > 0) {
        await this.storage.delete(keys);
        deleted += keys.length;
      }

      cursor = page.cursor;
    } while (cursor !== undefined);

    return deleted;
  }

  private async unusedKeys(files: readonly StorageListEntry[]): Promise<string[]> {
    const candidates = files.flatMap(({ key }) => {
      const params = parseUserImageKey(key);
      return params === null ? [] : [{ key, params }];
    });
    const images = await this.users.imagesById(candidates.map(({ params }) => params.userId));

    return candidates
      .filter(({ params }) => !isUserImageUrl(images.get(params.userId), params))
      .map(({ key }) => key);
  }

  private async stat(key: string): Promise<StorageFile> {
    try {
      return await this.storage.stat(key);
    } catch (error) {
      if (error instanceof StorageFileNotFoundError) {
        throw new NotFoundException();
      }

      throw error;
    }
  }

  // The user is already saved: a leftover file costs storage, failing the request would not undo
  // the change.
  private async deleteQuietly(key: string): Promise<void> {
    try {
      await this.storage.delete(key);
    } catch (error) {
      this.logger.warn({ message: 'Could not delete the previous profile image', key, error });
    }
  }
}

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
} from '@nestjs/storage';

import {
  USER_IMAGE_MAX_BYTES,
  userImageContentTypeSchema,
  type UserImageUpload,
  type UserImageUploadRequest,
} from '@stack88/schemas';

import { appConfig, type AppConfig } from '../../config/configs/app.config.js';
import type { SessionUser } from '../../core/auth/auth.types.js';
import type { UserRecord } from '../../database/database.types.js';
import {
  USER_IMAGE_CACHE_CONTROL,
  USER_IMAGE_EXTENSIONS,
  USER_IMAGE_UPLOAD_EXPIRES_IN,
} from './users.constants.js';
import { UsersService } from './users.service.js';
import type { UserImageParams } from './users.types.js';
import {
  storedUserImageKey,
  userImageFileName,
  userImageKey,
  userImageUrl,
} from './users.utils.js';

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

    return {
      key,
      url: upload.url,
      method: upload.method,
      headers: upload.headers,
      expiresAt: upload.expiresAt.toISOString(),
    };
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

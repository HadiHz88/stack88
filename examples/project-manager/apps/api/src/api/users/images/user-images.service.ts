import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  type StreamableFile,
} from '@nestjs/common';

import {
  USER_IMAGE_MAX_BYTES,
  type ImageUpload,
  type ImageUploadRequest,
} from '@project-manager/schemas';

import { appConfig, type AppConfig } from '../../../config/configs/app.config.js';
import type { SessionUser } from '../../../core/auth/auth.types.js';
import { ImageUploadsService } from '../../../core/storage/image-uploads.service.js';
import type { StoredImage } from '../../../core/storage/image-uploads.types.js';
import type { UserRecord } from '../../../database/database.types.js';
import { UsersService } from '../users.service.js';
import { USER_IMAGE_FOLDER } from './user-images.constants.js';
import type { UserImageParams } from './user-images.types.js';
import {
  isUserImageUrl,
  storedUserImageKey,
  userImageFileName,
  userImageKey,
  userImageUrl,
} from './user-images.utils.js';

@Injectable()
export class UserImagesService {
  constructor(
    private readonly uploads: ImageUploadsService,
    private readonly users: UsersService,
    @Inject(appConfig.KEY) private readonly config: AppConfig,
  ) {}

  createUpload(userId: string, request: ImageUploadRequest): Promise<ImageUpload> {
    return this.uploads.sign(USER_IMAGE_FOLDER, userId, request);
  }

  async update(user: SessionUser, key: string): Promise<UserRecord> {
    const fileName = userImageFileName(user.id, key);

    if (fileName === null) {
      throw new ForbiddenException();
    }

    if (!(await this.uploads.accept(key, USER_IMAGE_MAX_BYTES))) {
      throw new NotFoundException();
    }

    const previousKey = storedUserImageKey(this.config.publicUrl, user.id, user.image);
    const updated = await this.users.update(user.id, {
      image: userImageUrl(this.config.publicUrl, user.id, fileName),
    });

    if (previousKey !== null && previousKey !== key) {
      await this.uploads.deleteQuietly(previousKey);
    }

    return updated;
  }

  async remove(user: SessionUser): Promise<UserRecord> {
    const updated = await this.users.update(user.id, { image: null });
    await this.deleteFile(user);

    return updated;
  }

  // Once the record no longer points at it, whether the image was removed or the user was.
  async deleteFile(user: Pick<SessionUser, 'id' | 'image'>): Promise<void> {
    const key = storedUserImageKey(this.config.publicUrl, user.id, user.image);

    if (key !== null) {
      await this.uploads.deleteQuietly(key);
    }
  }

  serve(
    { userId, fileName }: UserImageParams,
    req: unknown,
    res: unknown,
  ): Promise<StreamableFile | undefined> {
    return this.uploads.serve(userImageKey(userId, fileName), req, res);
  }

  deleteUnused(uploadedBefore: Date): Promise<number> {
    return this.uploads.deleteUnused({
      folder: USER_IMAGE_FOLDER,
      uploadedBefore,
      findUsedKeys: (images) => this.usedKeys(images),
    });
  }

  private async usedKeys(images: readonly StoredImage[]): Promise<string[]> {
    const urls = await this.users.imagesById(images.map(({ ownerId }) => ownerId));

    return images
      .filter(({ ownerId, fileName }) =>
        isUserImageUrl(urls.get(ownerId), { userId: ownerId, fileName }),
      )
      .map(({ key }) => key);
  }
}

import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  type StreamableFile,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { inArray } from 'drizzle-orm';

import {
  ERROR_CODES,
  POST_COVER_MAX_BYTES,
  postCoverUploadSchema,
  type ImageUploadRequest,
  type PostCoverInput,
  type PostCoverUpload,
} from '@stack88/schemas';

import { appConfig, type AppConfig } from '../../../config/configs/app.config.js';
import { ImageUploadsService } from '../../../core/storage/image-uploads.service.js';
import type { StoredImage } from '../../../core/storage/image-uploads.types.js';
import { parseImageKey } from '../../../core/storage/image-uploads.utils.js';
import type { DrizzleDb } from '../../../database/database.types.js';
import { posts } from '../../../database/schema/posts.js';
import { POST_COVER_FOLDER } from './post-covers.constants.js';
import type { PostCoverColumns, PostCoverEdit, PostCoverParams } from './post-covers.types.js';
import { postCoverKey, postCoverUrl } from './post-covers.utils.js';

@Injectable()
export class PostCoversService {
  constructor(
    @InjectDrizzle() private readonly db: DrizzleDb,
    private readonly uploads: ImageUploadsService,
    @Inject(appConfig.KEY) private readonly config: AppConfig,
  ) {}

  async createUpload(userId: string, request: ImageUploadRequest): Promise<PostCoverUpload> {
    const upload = await this.uploads.sign(POST_COVER_FOLDER, userId, request);

    return postCoverUploadSchema.parse({
      ...upload,
      publicUrl: postCoverUrl(this.config.publicUrl, upload.key),
    });
  }

  // What to write for the cover a client sent: nothing when it sent none.
  async toColumns(
    cover: PostCoverInput | null | undefined,
    { editorId, currentKey }: PostCoverEdit,
  ): Promise<PostCoverColumns> {
    if (cover === undefined) {
      return {};
    }

    if (cover === null) {
      return { coverKey: null, coverAlt: '' };
    }

    // An admin sends back a key from the author's folder. It is left out of the write, so an edit
    // that overlaps a replacement cannot bring back a file that was just deleted.
    if (cover.key === currentKey) {
      return { coverAlt: cover.alt };
    }

    await this.checkUpload(cover.key, editorId);

    return { coverKey: cover.key, coverAlt: cover.alt };
  }

  async discard(key: string | null | undefined): Promise<void> {
    if (typeof key === 'string') {
      await this.uploads.deleteQuietly(key);
    }
  }

  serve(params: PostCoverParams, req: unknown, res: unknown): Promise<StreamableFile | undefined> {
    return this.uploads.serve(postCoverKey(params), req, res);
  }

  deleteUnused(uploadedBefore: Date): Promise<number> {
    return this.uploads.deleteUnused({
      folder: POST_COVER_FOLDER,
      uploadedBefore,
      findUsedKeys: (images) => this.usedKeys(images),
    });
  }

  private async checkUpload(key: string, editorId: string): Promise<void> {
    if (parseImageKey(POST_COVER_FOLDER, key)?.ownerId !== editorId) {
      throw new ForbiddenException();
    }

    if (!(await this.uploads.accept(key, POST_COVER_MAX_BYTES))) {
      throw new BadRequestException(undefined, { errorCode: ERROR_CODES.COVER_NOT_FOUND });
    }
  }

  private async usedKeys(images: readonly StoredImage[]): Promise<string[]> {
    const rows = await this.db
      .select({ key: posts.coverKey })
      .from(posts)
      .where(
        inArray(
          posts.coverKey,
          images.map(({ key }) => key),
        ),
      );

    return rows.flatMap(({ key }) => (key === null ? [] : [key]));
  }
}

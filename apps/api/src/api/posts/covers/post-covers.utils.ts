import { imageKey } from '../../../core/storage/image-uploads.utils.js';
import { POST_COVER_FOLDER } from './post-covers.constants.js';
import type { PostCoverParams } from './post-covers.types.js';

export function postCoverKey({ uploaderId, fileName }: PostCoverParams): string {
  return imageKey(POST_COVER_FOLDER, { ownerId: uploaderId, fileName });
}

export function postCoverUrl(baseUrl: string, key: string): string {
  return new URL(`/v1/posts/${key}`, baseUrl).href;
}

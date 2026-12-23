import { BadRequestException, ConflictException } from '@nestjs/common';

import { ADMIN_ROLE, ERROR_CODES, POST_PUBLISHED, type PostStatus } from '@stack88/schemas';

import type { SessionUser } from '../../core/auth/auth.types.js';
import {
  POST_CATEGORY_CONSTRAINT,
  POST_COVER_CONSTRAINT,
  POST_SLUG_CONSTRAINT,
} from '../../database/constraints.constants.js';
import { violatedConstraint } from '../../database/constraints.utils.js';
import type { PostRow } from './posts.types.js';

type PostAccess = Pick<PostRow, 'authorId' | 'status'>;
type Viewer = Pick<SessionUser, 'id' | 'role'>;

export function canViewPost(post: PostAccess, viewer: Viewer | undefined): boolean {
  return post.status === POST_PUBLISHED || post.authorId === viewer?.id;
}

export function canEditPost(post: PostAccess, viewer: Viewer): boolean {
  return post.authorId === viewer.id || viewer.role === ADMIN_ROLE;
}

// `status` is the one the post ends up with. A published post keeps no date, or turning it back into
// a draft would publish it again. An undefined date leaves the column alone.
export function toPostColumns<TFields extends { publishAt?: string | null | undefined }>(
  { publishAt, ...fields }: TFields,
  status: PostStatus,
) {
  const date = typeof publishAt === 'string' ? new Date(publishAt) : publishAt;

  return { ...fields, publishAt: status === POST_PUBLISHED ? null : date };
}

export function toPostWriteError(error: unknown): unknown {
  const constraint = violatedConstraint(error);

  if (constraint === POST_SLUG_CONSTRAINT) {
    return new ConflictException(undefined, { errorCode: ERROR_CODES.NAME_TAKEN, cause: error });
  }

  if (constraint === POST_CATEGORY_CONSTRAINT) {
    return new BadRequestException(undefined, {
      errorCode: ERROR_CODES.CATEGORY_NOT_FOUND,
      cause: error,
    });
  }

  // Another post already uses this upload, which would lose its cover when either one changes.
  if (constraint === POST_COVER_CONSTRAINT) {
    return new BadRequestException(undefined, {
      errorCode: ERROR_CODES.COVER_NOT_FOUND,
      cause: error,
    });
  }

  return error;
}

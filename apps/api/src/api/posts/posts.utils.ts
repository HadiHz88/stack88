import { BadRequestException, ConflictException } from '@nestjs/common';

import { ADMIN_ROLE, ERROR_CODES, POST_PUBLISHED } from '@stack88/schemas';

import type { SessionUser } from '../../core/auth/auth.types.js';
import {
  POST_CATEGORY_CONSTRAINT,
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

  return error;
}

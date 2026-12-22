import { BadRequestException, ConflictException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';

import { ERROR_CODES } from '@stack88/schemas';

import {
  POST_CATEGORY_CONSTRAINT,
  POST_SLUG_CONSTRAINT,
} from '../../database/constraints.constants.js';
import { canEditPost, canViewPost, toPostWriteError } from './posts.utils.js';

const author = { id: 'author', role: 'user' };
const reader = { id: 'reader', role: 'user' };
const admin = { id: 'admin', role: 'admin' };
const draft = { authorId: author.id, status: 'draft' } as const;
const published = { authorId: author.id, status: 'published' } as const;

describe('post access', () => {
  it('shows a draft to its author alone, admins included', () => {
    expect([author, reader, admin, undefined].map((who) => canViewPost(draft, who))).toEqual([
      true,
      false,
      false,
      false,
    ]);
  });

  it('shows a published post to everyone', () => {
    expect([author, reader, undefined].every((who) => canViewPost(published, who))).toBe(true);
  });

  it('lets the author and admins edit', () => {
    expect([author, reader, admin].map((who) => canEditPost(published, who))).toEqual([
      true,
      false,
      true,
    ]);
  });
});

describe('toPostWriteError', () => {
  const violation = (constraint: string) => Object.assign(new Error('violation'), { constraint });

  it('names the two violations a client can cause', () => {
    const taken = toPostWriteError(violation(POST_SLUG_CONSTRAINT));
    const missing = toPostWriteError(violation(POST_CATEGORY_CONSTRAINT));

    expect(taken).toBeInstanceOf(ConflictException);
    expect(taken).toMatchObject({ errorCode: ERROR_CODES.NAME_TAKEN });
    expect(missing).toBeInstanceOf(BadRequestException);
    expect(missing).toMatchObject({ errorCode: ERROR_CODES.CATEGORY_NOT_FOUND });
  });

  it('passes any other error through', () => {
    const error = new Error('connection lost');

    expect(toPostWriteError(error)).toBe(error);
  });
});

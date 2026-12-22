import { BadRequestException, ConflictException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';

import { ERROR_CODES } from '@stack88/schemas';

import {
  POST_CATEGORY_CONSTRAINT,
  POST_COVER_CONSTRAINT,
  POST_SLUG_CONSTRAINT,
} from '../../database/constraints.constants.js';
import { canEditPost, canViewPost, toPostColumns, toPostWriteError } from './posts.utils.js';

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

describe('toPostColumns', () => {
  const publishAt = '2026-09-01T08:00:00.000Z';

  it('sets, clears or leaves a draft’s date', () => {
    expect(toPostColumns({ title: 'Hi', publishAt }, 'draft')).toEqual({
      title: 'Hi',
      publishAt: new Date(publishAt),
    });
    expect(toPostColumns({ publishAt: null }, 'draft').publishAt).toBeNull();
    expect(toPostColumns({}, 'draft').publishAt).toBeUndefined();
  });

  it('drops the date of a published post', () => {
    expect(toPostColumns({ publishAt }, 'published').publishAt).toBeNull();
    expect(toPostColumns({}, 'published').publishAt).toBeNull();
  });
});

describe('toPostWriteError', () => {
  const violation = (constraint: string) => Object.assign(new Error('violation'), { constraint });

  it('names the violations a client can cause', () => {
    const taken = toPostWriteError(violation(POST_SLUG_CONSTRAINT));
    const missing = toPostWriteError(violation(POST_CATEGORY_CONSTRAINT));
    const cover = toPostWriteError(violation(POST_COVER_CONSTRAINT));

    expect(taken).toBeInstanceOf(ConflictException);
    expect(taken).toMatchObject({ errorCode: ERROR_CODES.NAME_TAKEN });
    expect(missing).toBeInstanceOf(BadRequestException);
    expect(missing).toMatchObject({ errorCode: ERROR_CODES.CATEGORY_NOT_FOUND });
    expect(cover).toBeInstanceOf(BadRequestException);
    expect(cover).toMatchObject({ errorCode: ERROR_CODES.COVER_NOT_FOUND });
  });

  it('passes any other error through', () => {
    const error = new Error('connection lost');

    expect(toPostWriteError(error)).toBe(error);
  });
});

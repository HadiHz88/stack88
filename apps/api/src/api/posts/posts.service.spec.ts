import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { getDrizzleToken } from '@nestjs/drizzle';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { appConfig } from '../../config/configs/app.config.js';
import type { SessionUser } from '../../core/auth/auth.types.js';
import { PostCoversService } from './covers/post-covers.service.js';
import { PostsService } from './posts.service.js';
import type { PostRow } from './posts.types.js';

const authorId = '0b8e8a0e-4f3a-4c1e-9a52-3f0d2b7c9e11';
const now = new Date('2026-08-25T10:00:00.000Z');

const post: PostRow = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  authorId,
  title: 'Hello, world',
  slug: 'hello-world',
  body: '',
  status: 'published',
  publishAt: null,
  coverKey: null,
  coverAlt: '',
  author: { id: authorId, name: 'Ada Lovelace', image: null },
  categories: [],
  createdAt: now,
  updatedAt: now,
};

const stranger: SessionUser = {
  id: '9d1c2b3a-4e5f-4a6b-8c7d-0e1f2a3b4c5d',
  email: 'grace@example.com',
  name: 'Grace Hopper',
  emailVerified: true,
  createdAt: now,
  updatedAt: now,
};

describe('PostsService', () => {
  let service: PostsService;
  const findFirst = vi.fn<() => Promise<PostRow | undefined>>();
  const transaction = vi.fn<() => Promise<void>>();
  const remove = vi.fn<() => void>();
  const toColumns = vi.fn<PostCoversService['toColumns']>();
  const discard = vi.fn<PostCoversService['discard']>();

  beforeEach(async () => {
    findFirst.mockReset();
    transaction.mockReset();
    remove.mockReset();
    toColumns.mockReset().mockResolvedValue({ coverKey: 'covers/new.png', coverAlt: '' });
    discard.mockReset().mockResolvedValue();
    const moduleRef = await Test.createTestingModule({
      providers: [
        PostsService,
        { provide: PostCoversService, useValue: { toColumns, discard } },
        { provide: appConfig.KEY, useValue: { publicUrl: 'http://localhost:3000' } },
        {
          provide: getDrizzleToken(),
          useValue: { query: { posts: { findFirst } }, transaction, delete: remove },
        },
      ],
    }).compile();

    service = moduleRef.get(PostsService);
  });

  it.each([
    ['a missing post', undefined, NotFoundException],
    ['someone else’s draft', { ...post, status: 'draft' as const }, NotFoundException],
    ['someone else’s published post', post, ForbiddenException],
  ])('refuses to change %s before writing anything', async (_, row, expected) => {
    findFirst.mockResolvedValue(row);

    await expect(service.update(post.id, stranger, { title: 'Mine now' })).rejects.toBeInstanceOf(
      expected,
    );
    await expect(service.remove(post.id, stranger)).rejects.toBeInstanceOf(expected);
    expect(toColumns).not.toHaveBeenCalled();
    expect(transaction).not.toHaveBeenCalled();
    expect(remove).not.toHaveBeenCalled();
  });

  it('deletes a replaced cover once the post is saved, and keeps it when saving fails', async () => {
    const author = { ...stranger, id: authorId };
    const update = () => service.update(post.id, author, { cover: { key: 'new', alt: '' } });
    findFirst.mockResolvedValue({ ...post, coverKey: 'covers/old.png' });

    transaction.mockRejectedValueOnce(new Error('connection lost'));
    await expect(update()).rejects.toThrow('connection lost');
    expect(discard).not.toHaveBeenCalled();

    transaction.mockResolvedValueOnce();
    await update();
    expect(discard).toHaveBeenCalledExactlyOnceWith('covers/old.png');
  });
});

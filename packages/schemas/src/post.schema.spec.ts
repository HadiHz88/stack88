import { describe, expect, it } from 'vitest';

import { PAGE_SIZE_DEFAULT } from './page.constants.js';
import { POST_CATEGORIES_MAX } from './post.constants.js';
import {
  createPostSchema,
  myPostListQuerySchema,
  postListQuerySchema,
  postPageSchema,
  postSchema,
  updatePostSchema,
} from './post.schema.js';

const id = '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13';

const validPost = {
  id,
  title: 'Hello, world',
  slug: 'hello-world',
  status: 'published',
  publishAt: null,
  body: 'The first post.',
  author: { id, name: 'Ada Lovelace', image: null },
  categories: [{ id, name: 'Engineering', slug: 'engineering' }],
  createdAt: '2026-08-25T10:00:00.000Z',
  updatedAt: '2026-08-25T10:00:00.000Z',
};

describe('postSchema', () => {
  it('accepts a well-formed post', () => {
    expect(postSchema.parse(validPost)).toEqual(validPost);
  });

  it('strips the author down to what the public may see', () => {
    const author = { ...validPost.author, email: 'ada@example.com', role: 'admin' };

    expect(postSchema.parse({ ...validPost, author }).author).toEqual(validPost.author);
  });

  it('rejects an unknown status', () => {
    expect(() => postSchema.parse({ ...validPost, status: 'archived' })).toThrow();
  });
});

describe('postPageSchema', () => {
  it('leaves the body out of a list', () => {
    const page = postPageSchema.parse({ items: [validPost], total: 1, page: 1, pageSize: 20 });

    expect(page.items[0]).not.toHaveProperty('body');
  });
});

describe('postListQuerySchema', () => {
  it('defaults to the first page, newest first', () => {
    expect(postListQuerySchema.parse({})).toEqual({
      page: 1,
      pageSize: PAGE_SIZE_DEFAULT,
      sort: '-createdAt',
    });
  });

  it('filters by status only in the author’s own list', () => {
    expect(myPostListQuerySchema.parse({ status: 'draft' }).status).toBe('draft');
    expect(postListQuerySchema.parse({ status: 'draft' })).not.toHaveProperty('status');
  });
});

describe('createPostSchema', () => {
  it('starts as an empty draft without categories', () => {
    expect(createPostSchema.parse({ title: ' Hello ' })).toEqual({
      title: 'Hello',
      body: '',
      status: 'draft',
      categoryIds: [],
    });
  });

  it('takes a date to publish on, in UTC', () => {
    const publishAt = '2026-09-01T08:00:00.000Z';

    expect(createPostSchema.parse({ title: 'Hello', publishAt }).publishAt).toBe(publishAt);
    expect(() => createPostSchema.parse({ title: 'Hello', publishAt: '2026-09-01' })).toThrow();
  });

  it('rejects a title without a letter or a digit', () => {
    expect(() => createPostSchema.parse({ title: '!!!' })).toThrow();
  });

  it('caps the number of categories', () => {
    const categoryIds = Array.from({ length: POST_CATEGORIES_MAX + 1 }, () => id);

    expect(() => createPostSchema.parse({ title: 'Hello', categoryIds })).toThrow();
  });
});

describe('updatePostSchema', () => {
  it('fills in nothing the client left out', () => {
    expect(updatePostSchema.parse({ title: 'Hello' })).toEqual({ title: 'Hello' });
  });
});

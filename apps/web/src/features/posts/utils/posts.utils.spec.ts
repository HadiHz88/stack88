import { describe, expect, it } from 'vitest';

import { postsSearchSchema } from '$/features/posts/model/posts.schema';

import { canEditPost, postsListQuery } from './posts.utils';

const POST = { author: { id: 'author-1', name: 'Ada' } };

describe('postsListQuery', () => {
  it('passes the filters on and replaces a sort the API would refuse', () => {
    const search = postsSearchSchema.parse({ page: 2, category: 'news', sort: 'author' });

    expect(postsListQuery(search)).toEqual({
      page: 2,
      pageSize: undefined,
      q: undefined,
      category: 'news',
      sort: '-createdAt',
    });
  });
});

describe('postsSearchSchema', () => {
  it('drops a scope or status it does not know instead of failing', () => {
    expect(postsSearchSchema.parse({ scope: 'all', status: 'archived' })).toEqual({});
  });
});

describe('canEditPost', () => {
  it('lets the author and admins edit, and nobody else', () => {
    expect(canEditPost(POST, { id: 'author-1', role: 'user' })).toBe(true);
    expect(canEditPost(POST, { id: 'someone', role: 'admin' })).toBe(true);
    expect(canEditPost(POST, { id: 'someone', role: 'user' })).toBe(false);
  });
});

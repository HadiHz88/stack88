import { describe, expect, it } from 'vitest';

import { toPost, toPostSummary } from './posts.mapper.js';
import type { PostRow } from './posts.types.js';

const authorId = '0b8e8a0e-4f3a-4c1e-9a52-3f0d2b7c9e11';

const baseUrl = 'http://localhost:3000';
const coverKey = `covers/${authorId}/9d1c2b3a-4e5f-4a6b-8c7d-0e1f2a3b4c5d.png`;

const row: PostRow = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  authorId,
  title: 'Hello, world',
  slug: 'hello-world',
  body: 'The first post.',
  status: 'draft',
  publishAt: new Date('2026-09-01T08:00:00.000Z'),
  coverKey,
  coverAlt: 'A lab',
  author: { id: authorId, name: 'Ada Lovelace', image: null },
  categories: [
    { id: '9d1c2b3a-4e5f-4a6b-8c7d-0e1f2a3b4c5d', name: 'Engineering', slug: 'engineering' },
  ],
  createdAt: new Date('2026-08-25T10:00:00.000Z'),
  updatedAt: new Date('2026-08-25T11:30:00.000Z'),
};

const summary = {
  id: row.id,
  title: 'Hello, world',
  slug: 'hello-world',
  status: 'draft',
  publishAt: '2026-09-01T08:00:00.000Z',
  cover: { key: coverKey, url: `${baseUrl}/v1/posts/${coverKey}`, alt: 'A lab' },
  author: row.author,
  categories: row.categories,
  createdAt: '2026-08-25T10:00:00.000Z',
  updatedAt: '2026-08-25T11:30:00.000Z',
};

describe('posts mapper', () => {
  it('maps a row to a list item without its body', () => {
    expect(toPostSummary(row, baseUrl)).toEqual(summary);
  });

  it('has no cover without a key', () => {
    expect(toPostSummary({ ...row, coverKey: null }, baseUrl).cover).toBeNull();
  });

  it('maps a row to the full post', () => {
    expect(toPost(row, baseUrl)).toEqual({ ...summary, body: 'The first post.' });
  });
});

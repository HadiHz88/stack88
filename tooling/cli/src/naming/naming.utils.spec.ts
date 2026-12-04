import { describe, expect, it } from 'vitest';

import { singularize, toCaseNames, validateKebabName } from './naming.utils.js';

describe('validateKebabName', () => {
  it.each(['posts', 'blog-posts', 'v2-items'])('accepts %s', (name) => {
    expect(validateKebabName(name)).toBeUndefined();
  });

  it.each(['', 'Posts', 'blog_posts', 'blog--posts', '-posts', 'posts-', '2posts'])(
    'rejects %j',
    (name) => {
      expect(validateKebabName(name)).toMatch(/kebab-case/);
    },
  );
});

describe('singularize', () => {
  it.each([
    ['posts', 'post'],
    ['blog-posts', 'blog-post'],
    ['categories', 'category'],
    ['boxes', 'box'],
    ['matches', 'match'],
    ['addresses', 'address'],
    ['classes', 'class'],
    ['news', 'new'],
    ['data', 'data'],
  ])('%s -> %s', (plural, singular) => {
    expect(singularize(plural)).toBe(singular);
  });
});

describe('toCaseNames', () => {
  it('derives every case from kebab-case', () => {
    expect(toCaseNames('blog-post')).toEqual({
      kebab: 'blog-post',
      camel: 'blogPost',
      pascal: 'BlogPost',
      constant: 'BLOG_POST',
      snake: 'blog_post',
      words: 'blog post',
    });
  });
});

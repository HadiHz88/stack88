import { describe, expect, it } from 'vitest';

import { categoryOptions, toggleCategory } from './post-form.utils';

const NEWS = { id: 'news-id', name: 'News', slug: 'news' };
const GUIDES = { id: 'guides-id', name: 'Guides', slug: 'guides' };

describe('categoryOptions', () => {
  it('adds the categories of the post that the listed page misses, once each', () => {
    expect(categoryOptions([NEWS], [NEWS, GUIDES])).toEqual([NEWS, GUIDES]);
  });
});

describe('toggleCategory', () => {
  it('adds and removes an id without repeating it', () => {
    expect(toggleCategory(['a'], 'b', true)).toEqual(['a', 'b']);
    expect(toggleCategory(['a'], 'a', true)).toEqual(['a']);
    expect(toggleCategory(['a', 'b'], 'a', false)).toEqual(['b']);
  });
});

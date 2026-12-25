import { describe, expect, it } from 'vitest';

import type { DocsPageMeta } from './docs.types';
import { docsPath, docsSlug, groupDocs, neighbours, sortDocs } from './docs.utils';

const pages: DocsPageMeta[] = [
  { id: 'generators', title: 'Generators', section: 'Fundamentals', order: 2 },
  { id: 'getting-started', title: 'Getting started', section: 'Start here', order: 2 },
  { id: 'contracts', title: 'Contracts', section: 'Fundamentals', order: 1 },
  { id: 'index', title: 'Introduction', section: 'Start here', order: 1 },
];

describe('docs utils', () => {
  it('serves the index page at the docs root', () => {
    expect(docsSlug('index')).toBeUndefined();
    expect(docsPath('index')).toBe('/docs/');
    expect(docsPath('getting-started')).toBe('/docs/getting-started/');
  });

  it('orders pages by section, then by their order', () => {
    expect(sortDocs(pages).map((page) => page.id)).toEqual([
      'index',
      'getting-started',
      'contracts',
      'generators',
    ]);
  });

  it('groups pages under their section and drops empty sections', () => {
    expect(groupDocs(pages).map((group) => [group.section, group.pages.length])).toEqual([
      ['Start here', 2],
      ['Fundamentals', 2],
    ]);
    expect(groupDocs(pages.filter((page) => page.section === 'Fundamentals'))).toHaveLength(1);
  });

  it('finds the previous and next page across sections', () => {
    expect(neighbours(pages, 'getting-started')).toEqual({
      previous: pages[3],
      next: pages[2],
    });
    expect(neighbours(pages, 'index').previous).toBeUndefined();
    expect(neighbours(pages, 'generators').next).toBeUndefined();
  });
});

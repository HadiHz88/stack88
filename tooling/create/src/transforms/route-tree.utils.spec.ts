import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { ROUTE_TREE } from './example.constants.js';
import { dropRoutes } from './route-tree.utils.js';

const TREE = resolve(import.meta.dirname, '../../../..', ROUTE_TREE);

describe('dropRoutes', () => {
  it('removes every mention of the routes and keeps the unions closed', async () => {
    const tree = dropRoutes(await readFile(TREE, 'utf8'), 'AppPosts', '/posts');

    expect(tree).not.toMatch(/posts/i);
    expect(tree).toContain("    | '/sign-in/two-factor';\n  fileRoutesByTo");
    expect(tree).toContain('const AppSettingsRoute = ');
    expect(tree).toContain("    '/_app/settings': {\n");
  });

  it('refuses a tree without them', () => {
    expect(() => dropRoutes('const AppRoute = 1;\n', 'AppPosts', '/posts')).toThrow(
      'The template changed',
    );
  });
});

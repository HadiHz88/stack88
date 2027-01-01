import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { ROUTE_TREE } from './example.constants.js';
import { dropRoutes } from './route-tree.utils.js';

const TREE = resolve(import.meta.dirname, '../../../..', ROUTE_TREE);

describe('dropRoutes', () => {
  it('removes every mention of the routes and keeps the unions closed', async () => {
    const tree = dropRoutes(await readFile(TREE, 'utf8'), 'AppPosts');

    expect(tree).not.toMatch(/posts/i);
    expect(tree).toContain("    | '/sign-in/two-factor';\n  fileRoutesByTo");
    expect(tree).toContain('const AppSettingsRoute = ');
    expect(tree).toContain("    '/_app/settings': {\n");
  });

  it('drops a layout with its only page, and leaves the home page its path', async () => {
    const tree = dropRoutes(await readFile(TREE, 'utf8'), 'Dev');

    expect(tree).not.toMatch(/Dev|_dev|'\/ui'/);
    expect(tree).toContain("  fullPaths:\n    | '/'\n");
    expect(tree).toContain('  AuthRoute: AuthRouteWithChildren,\n};');
    expect(tree).not.toContain('\n\n\n');
  });

  it('refuses a tree without them', () => {
    expect(() => dropRoutes('const AppRoute = 1;\n', 'AppPosts')).toThrow('The template changed');
  });
});

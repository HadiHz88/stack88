import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { CliError } from '../cli/cli.error.js';
import {
  COMMON_CATALOGS,
  ERROR_CATALOGS,
  EXAMPLE_ERROR_CODES,
  EXAMPLE_PATHS,
  EXAMPLE_REPORT_LINE,
  EXAMPLE_SNIPPETS,
  ROUTE_TREE,
} from './example.constants.js';
import { dropRoutes } from './route-tree.utils.js';
import { asObject, cut, editJson, removeIfPresent, writeFormatted } from './tree.utils.js';

async function removePath(root: string, path: string): Promise<void> {
  if (!(await removeIfPresent(root, path))) {
    throw new CliError(`The template changed: ${path} is not there.`);
  }
}

async function cutSnippets(
  root: string,
  path: string,
  snippets: readonly (string | RegExp)[],
): Promise<void> {
  const text = await readFile(join(root, path), 'utf8');
  const edited = snippets.reduce<string>((current, snippet) => cut(current, snippet, path), text);
  await writeFormatted(root, path, edited);
}

async function removeErrorCodes(root: string, path: string): Promise<void> {
  await editJson(root, path, (catalog) => {
    const codes = asObject(catalog['codes'], `${path} codes`);
    for (const code of EXAMPLE_ERROR_CODES) {
      delete codes[code];
    }
  });
}

async function removeRoutes(root: string): Promise<void> {
  const path = join(root, ROUTE_TREE);
  await writeFile(path, dropRoutes(await readFile(path, 'utf8'), 'AppPosts', '/posts'), 'utf8');
}

// Runs before any app is dropped: the example reaches into the API, the web app and the shared
// packages, and the packages stay whichever apps are kept.
export async function dropExample(root: string): Promise<{ removed: string[] }> {
  await Promise.all(EXAMPLE_PATHS.map((path) => removePath(root, path)));
  await Promise.all(
    Object.entries(EXAMPLE_SNIPPETS).map(([path, snippets]) => cutSnippets(root, path, snippets)),
  );
  await Promise.all([
    removeRoutes(root),
    ...ERROR_CATALOGS.map((path) => removeErrorCodes(root, path)),
    ...COMMON_CATALOGS.map((path) => editJson(root, path, (catalog) => delete catalog['posts'])),
  ]);

  return { removed: [EXAMPLE_REPORT_LINE] };
}

import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { WEB_MANIFEST } from './desktop.constants.js';
import { ROUTE_TREE } from './example.constants.js';
import { dropRoutes } from './route-tree.utils.js';
import { SMALL_AUTH_MODEL_EDITS } from './small-auth-model.constants.js';
import { SMALL_CODE_EDITS } from './small-code.constants.js';
import { SMALL_DOCS_EDITS } from './small-docs.constants.js';
import {
  SMALL_PATHS,
  SMALL_REPORT_LINE,
  SMALL_ROUTES,
  SMALL_WEB_DEPENDENCIES,
} from './small-paths.constants.js';
import { asObject, editJson, editSnippets, exists, removePath } from './tree.utils.js';

async function removeRoutes(root: string): Promise<void> {
  const path = join(root, ROUTE_TREE);
  await writeFile(path, SMALL_ROUTES.reduce(dropRoutes, await readFile(path, 'utf8')), 'utf8');
}

// The API keeps every way to sign in: its plugins share tables and migrations, and `AUTH_METHODS`
// turns them off. What goes is the web app's screens for them, and its component catalogue.
export async function keepSmall(root: string): Promise<{ removed: string[] }> {
  const edits = { ...SMALL_CODE_EDITS, ...SMALL_AUTH_MODEL_EDITS, ...SMALL_DOCS_EDITS };
  await Promise.all(SMALL_PATHS.map((path) => removePath(root, path)));
  await Promise.all(
    Object.entries(edits).map(async ([path, snippets]) => {
      // The API is not always kept beside the web app.
      if (path.startsWith('apps/api/') && !(await exists(root, path))) {
        return;
      }
      await editSnippets(root, path, snippets);
    }),
  );
  await removeRoutes(root);
  await editJson(root, WEB_MANIFEST, (manifest) => {
    const dependencies = asObject(manifest['dependencies'], `${WEB_MANIFEST} dependencies`);
    for (const name of SMALL_WEB_DEPENDENCIES) {
      delete dependencies[name];
    }
  });

  return { removed: [SMALL_REPORT_LINE] };
}

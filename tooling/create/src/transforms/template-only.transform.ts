import { readdir, rmdir } from 'node:fs/promises';
import { join } from 'node:path';

import {
  TEMPLATE_ONLY_KNIP_WORKSPACES,
  TEMPLATE_ONLY_PATHS,
  TEMPLATE_ONLY_SCRIPTS,
} from './template-only.constants.js';
import { asObject, editJson, removeIfPresent } from './tree.utils.js';

async function removeEmptyScriptsDirectory(root: string): Promise<void> {
  const entries = await readdir(join(root, 'scripts')).catch(() => undefined);
  if (entries?.length === 0) {
    await rmdir(join(root, 'scripts'));
  }
}

export async function removeTemplateOnly(root: string): Promise<{ removed: string[] }> {
  const present = await Promise.all(TEMPLATE_ONLY_PATHS.map((path) => removeIfPresent(root, path)));
  await removeEmptyScriptsDirectory(root);

  await editJson(root, 'package.json', (manifest) => {
    const scripts = asObject(manifest['scripts'], 'package.json scripts');
    for (const script of TEMPLATE_ONLY_SCRIPTS) {
      delete scripts[script];
    }
  });
  await editJson(root, 'knip.json', (knip) => {
    const workspaces = asObject(knip['workspaces'], 'knip.json workspaces');
    for (const workspace of TEMPLATE_ONLY_KNIP_WORKSPACES) {
      delete workspaces[workspace];
    }
  });

  return { removed: TEMPLATE_ONLY_PATHS.filter((_, index) => present[index]) };
}

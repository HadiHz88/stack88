import type { AppName } from '../project/project.types.js';
import { DESKTOP_API_EDITS } from './desktop-api.constants.js';
import { DESKTOP_WEB_EDITS, DESKTOP_WEB_PATHS } from './desktop-web.constants.js';
import {
  DESKTOP_DEV_DEPENDENCY,
  DESKTOP_REPORT_LINE,
  DESKTOP_ROOT_EDITS,
  DESKTOP_SCRIPTS,
  DESKTOP_SHELL,
  WEB_MANIFEST,
} from './desktop.constants.js';
import type { SnippetEdits } from './transforms.types.js';
import { asObject, editJson, editSnippets, removeIfPresent } from './tree.utils.js';

async function applyEdits(root: string, files: SnippetEdits): Promise<void> {
  await Promise.all(Object.entries(files).map(([path, edits]) => editSnippets(root, path, edits)));
}

async function dropFromWeb(root: string): Promise<void> {
  await Promise.all(DESKTOP_WEB_PATHS.map((path) => removeIfPresent(root, path)));
  await editJson(root, WEB_MANIFEST, (manifest) => {
    const scripts = asObject(manifest['scripts'], `${WEB_MANIFEST} scripts`);
    for (const script of DESKTOP_SCRIPTS) {
      delete scripts[script];
    }
    delete asObject(manifest['devDependencies'], `${WEB_MANIFEST} devDependencies`)[
      DESKTOP_DEV_DEPENDENCY
    ];
  });
  await applyEdits(root, DESKTOP_WEB_EDITS);
}

export async function dropDesktop(
  root: string,
  apps: readonly AppName[],
): Promise<{ removed: string[] }> {
  await applyEdits(root, DESKTOP_ROOT_EDITS);
  if (apps.includes('api')) {
    await applyEdits(root, DESKTOP_API_EDITS);
  }
  if (apps.includes('web')) {
    await dropFromWeb(root);
    return { removed: [DESKTOP_SHELL, DESKTOP_REPORT_LINE] };
  }

  return { removed: apps.includes('api') ? [DESKTOP_REPORT_LINE] : [] };
}

import type { AppName } from '../project/project.types.js';
import { CI_WORKFLOW } from './apps.constants.js';
import {
  BROWSER_CI_JOB,
  BROWSER_COMPOSE,
  BROWSER_DEV_DEPENDENCY,
  BROWSER_ROOT_SCRIPTS,
  BROWSER_TASK,
  BROWSER_WEB_PATHS,
  BROWSER_WEB_SNIPPETS,
} from './browser-tests.constants.js';
import { WEB_MANIFEST } from './desktop.constants.js';
import { asObject, cut, editJson, editText, removeIfPresent } from './tree.utils.js';

async function dropFromWeb(root: string): Promise<void> {
  await Promise.all(BROWSER_WEB_PATHS.map((path) => removeIfPresent(root, path)));
  await editJson(root, WEB_MANIFEST, (manifest) => {
    delete asObject(manifest['scripts'], `${WEB_MANIFEST} scripts`)[BROWSER_TASK];
    delete asObject(manifest['devDependencies'], `${WEB_MANIFEST} devDependencies`)[
      BROWSER_DEV_DEPENDENCY
    ];
  });
  await Promise.all(
    Object.entries(BROWSER_WEB_SNIPPETS).map(([path, snippets]) =>
      editText(root, path, (text) =>
        snippets.reduce<string>((current, snippet) => cut(current, snippet, path), text),
      ),
    ),
  );
}

// They open the web app against the API, so a project without either has nothing to run them on.
export async function dropBrowserTests(
  root: string,
  dropped: readonly AppName[],
): Promise<string[]> {
  await removeIfPresent(root, BROWSER_COMPOSE);
  await editText(root, CI_WORKFLOW, (text) => cut(text, BROWSER_CI_JOB, CI_WORKFLOW));
  await editJson(root, 'package.json', (manifest) => {
    const scripts = asObject(manifest['scripts'], 'package.json scripts');
    for (const script of BROWSER_ROOT_SCRIPTS) {
      delete scripts[script];
    }
  });
  await editJson(root, 'turbo.json', (turbo) => {
    delete asObject(turbo['tasks'], 'turbo.json tasks')[BROWSER_TASK];
  });
  if (!dropped.includes('web')) {
    await dropFromWeb(root);
  }

  return [BROWSER_COMPOSE];
}

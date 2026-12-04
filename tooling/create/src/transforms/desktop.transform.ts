import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { CliError } from '../cli/cli.error.js';
import {
  DESKTOP_DEV_DEPENDENCY,
  DESKTOP_README_HEADING,
  DESKTOP_README_LINES,
  DESKTOP_SCRIPTS,
  DESKTOP_SHELL,
  WEB_MANIFEST,
  WEB_README,
} from './desktop.constants.js';
import { asObject, editJson, removeIfPresent, writeFormatted } from './tree.utils.js';

function withoutDesktopSection(readme: string): string {
  const start = readme.indexOf(DESKTOP_README_HEADING);
  if (start === -1) {
    throw new CliError(`The template changed: ${WEB_README} has no "${DESKTOP_README_HEADING}".`);
  }
  const next = readme.indexOf('\n## ', start + DESKTOP_README_HEADING.length);
  const end = next === -1 ? readme.length : next + 1;

  return `${readme.slice(0, start)}${readme.slice(end)}`.replace(DESKTOP_README_LINES, '');
}

export async function dropDesktop(root: string): Promise<{ removed: string[]; edited: string[] }> {
  await removeIfPresent(root, DESKTOP_SHELL);

  await editJson(root, WEB_MANIFEST, (manifest) => {
    const scripts = asObject(manifest['scripts'], `${WEB_MANIFEST} scripts`);
    for (const script of DESKTOP_SCRIPTS) {
      delete scripts[script];
    }
    delete asObject(manifest['devDependencies'], `${WEB_MANIFEST} devDependencies`)[
      DESKTOP_DEV_DEPENDENCY
    ];
  });

  const readme = await readFile(join(root, WEB_README), 'utf8');
  await writeFormatted(root, WEB_README, withoutDesktopSection(readme));

  return { removed: [DESKTOP_SHELL], edited: [WEB_MANIFEST, WEB_README] };
}

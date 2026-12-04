import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import type { ProjectOptions } from '../project/project.types.js';
import { formatOptions, listFiles, reformat } from './tree.utils.js';

function replacements({ name, scope }: ProjectOptions): readonly (readonly [string, string])[] {
  return [
    ['@monostack-kit', scope],
    ['monostack-kit', name],
    ['monostack_kit', name.replaceAll('-', '_')],
    ['monostack', name],
  ];
}

async function renameFile(root: string, file: string, pairs: ReturnType<typeof replacements>) {
  const buffer = await readFile(join(root, file));
  if (buffer.includes(0)) {
    return false;
  }

  const original = buffer.toString('utf8');
  const renamed = pairs.reduce((text, [from, to]) => text.replaceAll(from, to), original);
  if (renamed === original) {
    return false;
  }
  await writeFile(join(root, file), renamed, 'utf8');

  return true;
}

export async function renameProject(root: string, project: ProjectOptions): Promise<number> {
  const pairs = replacements(project);
  const files = await listFiles(root);
  const changed = await Promise.all(files.map((file) => renameFile(root, file, pairs)));
  const renamed = files.filter((_, index) => changed[index]);

  // Shorter or longer names move line widths, so tables and wrapped lines need a new layout.
  const options = await formatOptions(root);
  await Promise.all(renamed.map((file) => reformat(root, file, options)));

  return renamed.length;
}

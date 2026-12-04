import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import type { AppName } from '../project/project.types.js';
import { DOC_MARKERS } from './docs.constants.js';
import { listFiles } from './tree.utils.js';

export async function docsMentioning(root: string, dropped: readonly AppName[]): Promise<string[]> {
  const markers = dropped.flatMap((app) => DOC_MARKERS[app]);
  if (markers.length === 0) {
    return [];
  }

  const docs = (await listFiles(root)).filter((file) => file.endsWith('.md'));
  const texts = await Promise.all(docs.map((file) => readFile(join(root, file), 'utf8')));

  return docs.filter((_, index) => markers.some((marker) => texts[index]?.includes(marker)));
}

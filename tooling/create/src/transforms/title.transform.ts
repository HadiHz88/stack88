import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { TEMPLATE_TITLE, TITLE_SNIPPETS } from './title.constants.js';
import { exists, replaceOnce, writeFormatted } from './tree.utils.js';

// `validateTitle` refuses what JSON would need escaped, so only these two are left.
function escapedFor(path: string, title: string): string {
  if (path.endsWith('.html')) {
    return title.replaceAll('&', '&amp;');
  }

  return path.endsWith('.ts') ? title.replaceAll("'", String.raw`\'`) : title;
}

async function writeTitle(
  root: string,
  path: string,
  snippets: readonly string[],
  title: string,
): Promise<void> {
  // The file went with an app or the desktop shell.
  if (!(await exists(root, path))) {
    return;
  }

  const text = await readFile(join(root, path), 'utf8');
  const edited = snippets.reduce(
    (current, snippet) =>
      replaceOnce(
        current,
        snippet,
        snippet.replace(TEMPLATE_TITLE, () => escapedFor(path, title)),
        path,
      ),
    text,
  );
  await writeFormatted(root, path, edited);
}

// Runs before the rename, which turns every `stack88` left into the kebab-case name.
export async function setTitle(root: string, title: string): Promise<void> {
  await Promise.all(
    Object.entries(TITLE_SNIPPETS).map(([path, snippets]) =>
      writeTitle(root, path, snippets, title),
    ),
  );
}

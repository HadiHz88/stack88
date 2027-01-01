import { CliError } from '../cli/cli.error.js';
import type { Language } from '../project/project.types.js';
import {
  CATALOG_LISTS,
  LANGUAGE_EDITS,
  LANGUAGE_FOLDERS,
  LOCALE_LISTS,
  SHOWCASE_SETTINGS,
} from './languages.constants.js';
import { editJson, editSnippets, pruneList, removeIfPresent } from './tree.utils.js';

async function removeFolder(root: string, path: string): Promise<string> {
  if (!(await removeIfPresent(root, path))) {
    throw new CliError(`The template changed: ${path} is not there.`);
  }

  return path;
}

async function dropLanguage(root: string, language: Language): Promise<string[]> {
  const removed = await Promise.all(
    LANGUAGE_FOLDERS.map((folder) => removeFolder(root, `${folder}/${language}`)),
  );
  for (const path of CATALOG_LISTS) {
    await editSnippets(root, path, [
      [new RegExp(`import ${language}[A-Z]\\w* from .*\\n`, 'g'), ''],
      [new RegExp(` {2}${language}: \\{ .*\\n`), ''],
    ]);
  }
  for (const path of LOCALE_LISTS) {
    await editSnippets(root, path, [[`, '${language}'`, '']]);
  }
  for (const [path, edits] of Object.entries(LANGUAGE_EDITS[language] ?? {})) {
    await editSnippets(root, path, edits);
  }
  await editJson(root, SHOWCASE_SETTINGS, (settings) => {
    pruneList(settings, 'locales', [language]);
  });

  return removed;
}

// Runs before any app is dropped, so every file it edits is there. One language at a time, since
// they share files.
export async function dropLanguages(
  root: string,
  dropped: readonly Language[],
): Promise<{ removed: string[] }> {
  const removed: string[] = [];
  for (const language of dropped) {
    removed.push(...(await dropLanguage(root, language)));
  }

  return { removed };
}

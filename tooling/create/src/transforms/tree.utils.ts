import { access, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { format, getFileInfo, type Options } from 'prettier';

import { CliError } from '../cli/cli.error.js';
import type { JsonObject, SnippetEdit } from './transforms.types.js';

const FORMAT_KEYS = ['printWidth', 'singleQuote', 'trailingComma', 'endOfLine'] as const;

export async function exists(root: string, path: string): Promise<boolean> {
  try {
    await access(join(root, path));
    return true;
  } catch {
    return false;
  }
}

export async function removeIfPresent(root: string, path: string): Promise<boolean> {
  if (!(await exists(root, path))) {
    return false;
  }
  await rm(join(root, path), { recursive: true, force: true });

  return true;
}

export async function removePath(root: string, path: string): Promise<void> {
  if (!(await removeIfPresent(root, path))) {
    throw new CliError(`The template changed: ${path} is not there.`);
  }
}

const SKIPPED_DIRECTORIES = new Set(['node_modules', '.git']);

export async function listFiles(root: string): Promise<string[]> {
  const entries = await readdir(root, { recursive: false, withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const path = join(entry.parentPath, entry.name);
      if (entry.isDirectory() && !SKIPPED_DIRECTORIES.has(entry.name)) {
        return (await listFiles(path)).map((file) => join(entry.name, file));
      }
      return entry.isFile() ? [relative(root, path)] : [];
    }),
  );

  return nested.flat();
}

function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function asObject(value: unknown, label: string): JsonObject {
  if (!isJsonObject(value)) {
    throw new CliError(`The template changed: ${label} is not an object.`);
  }

  return value;
}

export async function formatOptions(root: string): Promise<Options> {
  const config = asObject(
    JSON.parse(await readFile(join(root, '.prettierrc.json'), 'utf8')),
    '.prettierrc.json',
  );

  return Object.fromEntries(
    FORMAT_KEYS.filter((key) => key in config).map((key) => [key, config[key]]),
  );
}

export async function writeFormatted(root: string, path: string, text: string): Promise<void> {
  const filepath = join(root, path);
  // `.env.example`, `.gitignore` and the like have no parser.
  const { inferredParser } = await getFileInfo(filepath);
  const formatted =
    inferredParser === null
      ? text
      : await format(text, { ...(await formatOptions(root)), filepath });
  await writeFile(filepath, formatted, 'utf8');
}

export async function reformat(root: string, path: string, options: Options): Promise<void> {
  const filepath = join(root, path);
  const info = await getFileInfo(filepath, {
    ignorePath: join(root, '.prettierignore'),
    resolveConfig: false,
  });
  if (info.ignored || info.inferredParser === null) {
    return;
  }

  const text = await readFile(filepath, 'utf8');
  await writeFile(filepath, await format(text, { ...options, filepath }), 'utf8');
}

export async function editJson(
  root: string,
  path: string,
  edit: (json: JsonObject) => void,
): Promise<void> {
  const json = asObject(JSON.parse(await readFile(join(root, path), 'utf8')), path);
  edit(json);
  await writeFormatted(root, path, JSON.stringify(json, null, 2));
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item: unknown) => typeof item === 'string');
}

export function pruneList(object: JsonObject, key: string, unwanted: readonly string[]): void {
  const list = object[key];
  if (!isStringArray(list)) {
    return;
  }

  const left = list.filter((item) => !unwanted.includes(item));
  if (left.length > 0) {
    object[key] = left;
  } else {
    delete object[key];
  }
}

export function withoutEntries(
  list: unknown,
  key: string,
  values: readonly string[],
  label: string,
): unknown[] {
  if (!Array.isArray(list)) {
    throw new CliError(`The template changed: ${label} is not a list.`);
  }

  return list.filter((entry: unknown) => !values.includes(String(asObject(entry, label)[key])));
}

export function replaceOnce(
  text: string,
  snippet: string | RegExp,
  replacement: string,
  path: string,
): string {
  const found = typeof snippet === 'string' ? text.includes(snippet) : snippet.test(text);
  if (!found) {
    throw new CliError(`The template changed: ${path} no longer contains\n${String(snippet)}`);
  }

  return text.replace(snippet, () => replacement);
}

export function cut(text: string, snippet: string | RegExp, path: string): string {
  return replaceOnce(text, snippet, '', path);
}

export async function editText(
  root: string,
  path: string,
  edit: (text: string) => string,
): Promise<void> {
  const text = await readFile(join(root, path), 'utf8');
  await writeFile(join(root, path), edit(text), 'utf8');
}

export async function editSnippets(
  root: string,
  path: string,
  edits: readonly SnippetEdit[],
): Promise<void> {
  const text = await readFile(join(root, path), 'utf8');
  const edited = edits.reduce(
    (current, [snippet, replacement]) => replaceOnce(current, snippet, replacement, path),
    text,
  );
  await writeFormatted(root, path, edited);
}

import { CliError } from '../cli/cli.error.js';
import {
  APP_NAMES,
  BASE_LANGUAGE,
  LANGUAGES,
  NAME_PATTERN,
  SCOPE_PATTERN,
  TITLE_PATTERN,
} from './project.constants.js';
import type { AppName, Language, ProjectOptions } from './project.types.js';

function parseList<T extends string>(list: string, known: readonly T[], label: string): T[] {
  const requested = list
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  const unknown = requested.filter((item) => !known.some((name) => name === item));

  if (unknown.length > 0) {
    throw new CliError(`Unknown ${label}: ${unknown.join(', ')}. Choose from ${known.join(', ')}.`);
  }

  return known.filter((name) => requested.includes(name));
}

export function parseApps(list: string): AppName[] {
  const apps = parseList(list, APP_NAMES, 'apps');
  if (apps.length === 0) {
    throw new CliError('Keep at least one app.');
  }

  return apps;
}

export function parseLanguages(list: string): Language[] {
  const languages = parseList(list, LANGUAGES, 'languages');
  if (!languages.includes(BASE_LANGUAGE)) {
    throw new CliError(
      `Keep ${BASE_LANGUAGE} in --languages: the other languages fall back to English.`,
    );
  }

  return languages;
}

export function validateName(value: string): string | undefined {
  return NAME_PATTERN.test(value)
    ? undefined
    : 'Use kebab-case: lowercase letters and digits, single dashes, starting with a letter.';
}

export function titleFromName(name: string): string {
  return name
    .split('-')
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(' ');
}

export function validateTitle(value: string): string | undefined {
  return TITLE_PATTERN.test(value)
    ? undefined
    : 'Use up to 50 characters, without quotation marks, backslashes, < > or { }.';
}

export function normalizeScope(value: string): string {
  return value.startsWith('@') ? value : `@${value}`;
}

export function validateScope(value: string): string | undefined {
  return SCOPE_PATTERN.test(normalizeScope(value))
    ? undefined
    : 'Use @ followed by kebab-case, e.g. @acme.';
}

export function checked(label: string, value: string, validate: typeof validateName): string {
  const problem = validate(value);
  if (problem !== undefined) {
    throw new CliError(`Invalid ${label} "${value}". ${problem}`);
  }

  return value;
}

export function droppedLanguages(kept: readonly Language[]): Language[] {
  return LANGUAGES.filter((language) => !kept.includes(language));
}

export function droppedApps(kept: readonly AppName[]): AppName[] {
  return APP_NAMES.filter((app) => !kept.includes(app));
}

export function describeWeb({ desktop, small }: ProjectOptions): string {
  const shell = `desktop shell ${desktop ? 'kept' : 'dropped'}`;

  return small ? `${shell}, email and password sign-in only, no component catalogue` : shell;
}

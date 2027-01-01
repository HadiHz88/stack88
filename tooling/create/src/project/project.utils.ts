import { CliError } from '../cli/cli.error.js';
import { APP_NAMES, NAME_PATTERN, SCOPE_PATTERN, TITLE_PATTERN } from './project.constants.js';
import type { AppName } from './project.types.js';

function isAppName(value: string): value is AppName {
  return APP_NAMES.some((app) => app === value);
}

export function parseApps(list: string): AppName[] {
  const requested = list
    .split(',')
    .map((app) => app.trim())
    .filter(Boolean);
  const unknown = requested.filter((app) => !isAppName(app));

  if (unknown.length > 0) {
    throw new CliError(`Unknown apps: ${unknown.join(', ')}. Choose from ${APP_NAMES.join(', ')}.`);
  }
  if (requested.length === 0) {
    throw new CliError('Keep at least one app.');
  }

  return APP_NAMES.filter((app) => requested.includes(app));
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

export function droppedApps(kept: readonly AppName[]): AppName[] {
  return APP_NAMES.filter((app) => !kept.includes(app));
}

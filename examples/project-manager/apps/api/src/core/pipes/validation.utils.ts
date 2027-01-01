import type { ValidationError } from '@project-manager/schemas';

import { VALIDATION_FALLBACK_KEY } from './validation.constants.js';
import type { ValidationIssue } from './validation.types.js';

function readIssueField(issue: ValidationIssue, name: string): string | undefined {
  const value: unknown = Reflect.get(issue, name);
  return typeof value === 'string' ? value : undefined;
}

// @nestjs/i18n tries these before its own `<code>.<format>`, `<code>.<origin>`, `<code>` keys, so
// the list repeats them and ends in one shared fallback: a code whose variants live in a nested
// object has no message of its own.
export function validationIssueKeys(issue: ValidationIssue): string[] {
  const code = readIssueField(issue, 'code');

  if (code === undefined) {
    return [VALIDATION_FALLBACK_KEY];
  }

  const variants = [readIssueField(issue, 'format'), readIssueField(issue, 'origin')].filter(
    (variant) => variant !== undefined,
  );

  return [...variants.map((variant) => `${code}.${variant}`), code, VALIDATION_FALLBACK_KEY];
}

export function issueField(issue: ValidationIssue): ValidationError['field'] {
  // Zod only emits bare keys; Standard Schema also allows `{ key }`.
  return (issue.path ?? [])
    .map((segment) => String(typeof segment === 'object' ? segment.key : segment))
    .join('.');
}

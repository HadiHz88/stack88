import { CliError } from '../cli/cli.error.js';
import { KEBAB_NAME_HINT, KEBAB_NAME_PATTERN } from './naming.constants.js';
import type { CaseNames, DomainNames } from './naming.types.js';

export function validateKebabName(value: string): string | undefined {
  return KEBAB_NAME_PATTERN.test(value) ? undefined : KEBAB_NAME_HINT;
}

export function singularize(name: string): string {
  if (name.endsWith('ies')) {
    return name.replace(/ies$/, 'y');
  }
  if (/(?:x|ch|sh|ss)es$/.test(name)) {
    return name.replace(/es$/, '');
  }
  if (/[^s]s$/.test(name)) {
    return name.replace(/s$/, '');
  }

  return name;
}

export function capitalize(part: string): string {
  return `${part.charAt(0).toUpperCase()}${part.slice(1)}`;
}

export function toCaseNames(kebab: string): CaseNames {
  const parts = kebab.split('-');
  const pascal = parts.map((part) => capitalize(part)).join('');

  return {
    kebab,
    pascal,
    camel: `${pascal.charAt(0).toLowerCase()}${pascal.slice(1)}`,
    constant: parts.join('_').toUpperCase(),
    snake: parts.join('_'),
    words: parts.join(' '),
  };
}

function checkedName(label: string, value: string): string {
  const problem = validateKebabName(value);
  if (problem !== undefined) {
    throw new CliError(`Invalid ${label} "${value}". ${problem}`);
  }

  return value;
}

export function toDomainNames(
  input: { readonly name: string; readonly entity: string | undefined },
  scope: string,
): DomainNames {
  const domain = checkedName('domain name', input.name);
  const entity = checkedName('entity name', input.entity ?? singularize(domain));

  return { scope, domain: toCaseNames(domain), entity: toCaseNames(entity) };
}

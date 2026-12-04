import { CliError } from '../../cli/cli.error.js';
import { singularize, toCaseNames, validateKebabName } from '../../naming/naming.utils.js';
import type { ApiDomainInput, ApiDomainNames } from './api-domain.types.js';

function checkedName(label: string, value: string): string {
  const problem = validateKebabName(value);
  if (problem !== undefined) {
    throw new CliError(`Invalid ${label} "${value}". ${problem}`);
  }

  return value;
}

export function toApiDomainNames(input: ApiDomainInput, scope: string): ApiDomainNames {
  const domain = checkedName('domain name', input.name);
  const entity = checkedName('entity name', input.entity ?? singularize(domain));

  return { scope, domain: toCaseNames(domain), entity: toCaseNames(entity) };
}

export function apiDomainNextSteps(scope: string, table: boolean): readonly string[] {
  return [
    `pnpm --filter ${scope}/schemas --filter ${scope}/contracts build`,
    ...(table ? [`pnpm --filter ${scope}/api db:generate`] : []),
    'pnpm check',
  ];
}

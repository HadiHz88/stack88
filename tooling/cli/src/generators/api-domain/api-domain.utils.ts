import type { ApiDomainInput } from './api-domain.types.js';

export function apiDomainNextSteps(
  scope: string,
  { name, entity, table, owned }: ApiDomainInput,
  hasWeb: boolean,
): readonly string[] {
  const entityFlag = entity === undefined ? '' : ` --entity ${entity}`;

  return [
    `pnpm --filter ${scope}/schemas --filter ${scope}/contracts build`,
    ...(table ? [`pnpm --filter ${scope}/api db:generate`] : []),
    ...(owned && hasWeb ? [`pnpm kit generate web-feature ${name}${entityFlag}`] : []),
    'pnpm check',
  ];
}

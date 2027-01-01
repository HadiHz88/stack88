import type { DomainNames } from '../../../naming/naming.types.js';

export function apiTemplate({ scope, domain, entity }: DomainNames): string {
  const contract = `${domain.camel}Contract`;

  return `import { ${contract}, type EndpointQuery } from '${scope}/contracts';
import type {
  Create${entity.pascal}Input,
  ${entity.pascal},
  ${entity.pascal}Page,
  Update${entity.pascal}Input,
} from '${scope}/schemas';

import { callEndpoint } from '$/lib/api-client';

export function list${domain.pascal}(
  query: EndpointQuery<typeof ${contract}.list>,
  signal?: AbortSignal,
): Promise<${entity.pascal}Page> {
  return callEndpoint(${contract}.list, { query, signal });
}

export function get${entity.pascal}(id: string, signal?: AbortSignal): Promise<${entity.pascal}> {
  return callEndpoint(${contract}.get, { params: { id }, signal });
}

export function create${entity.pascal}(body: Create${entity.pascal}Input): Promise<${entity.pascal}> {
  return callEndpoint(${contract}.create, { body });
}

export function update${entity.pascal}(id: string, body: Update${entity.pascal}Input): Promise<${entity.pascal}> {
  return callEndpoint(${contract}.update, { params: { id }, body });
}

export function delete${entity.pascal}(id: string): Promise<${entity.pascal}> {
  return callEndpoint(${contract}.remove, { params: { id } });
}
`;
}

export function constantsTemplate({ domain }: DomainNames): string {
  return `export const ${domain.constant}_QUERY_KEYS = {
  LIST: ['${domain.kebab}', 'list'] as const,
  DETAIL: ['${domain.kebab}', 'detail'] as const,
} as const;
`;
}

export function schemaTemplate({ scope, entity }: DomainNames): string {
  const sort = `${entity.constant}_DEFAULT_SORT`;
  const fields = `${entity.constant}_SORT_FIELDS`;

  return `import { ${sort}, ${fields}, sortSchema } from '${scope}/schemas';

// The URL forgives a hand-edited sort, the API does not: an unknown one falls back to the default.
export const ${entity.camel}SortSchema = sortSchema(${fields}).catch(${sort});
`;
}

export function queriesTemplate({ scope, domain, entity }: DomainNames): string {
  const keys = `${domain.constant}_QUERY_KEYS`;

  return `import { keepPreviousData, queryOptions } from '@tanstack/react-query';

import type { TableSearch } from '${scope}/table';

import { get${entity.pascal}, list${domain.pascal} } from '$/features/${domain.kebab}/api/${domain.kebab}.api';
import { ${keys} } from '$/features/${domain.kebab}/model/${domain.kebab}.constants';
import { ${entity.camel}SortSchema } from '$/features/${domain.kebab}/model/${domain.kebab}.schema';

export function ${entity.camel}ListQueryOptions(search: TableSearch) {
  return queryOptions({
    queryKey: [...${keys}.LIST, search],
    queryFn: ({ signal }) =>
      list${domain.pascal}({ ...search, sort: ${entity.camel}SortSchema.parse(search.sort) }, signal),
    placeholderData: keepPreviousData,
  });
}

export function ${entity.camel}QueryOptions(id: string) {
  return queryOptions({
    queryKey: [...${keys}.DETAIL, id],
    queryFn: ({ signal }) => get${entity.pascal}(id, signal),
  });
}
`;
}

import type { DomainNames } from '../../../naming/naming.types.js';

export function ownedContractTemplate({ scope, domain, entity }: DomainNames): string {
  return `import {
  create${entity.pascal}Schema,
  ${entity.camel}ListQuerySchema,
  ${entity.camel}PageSchema,
  ${entity.camel}ParamsSchema,
  ${entity.camel}Schema,
  update${entity.pascal}Schema,
} from '${scope}/schemas';

import { defineEndpoint } from './endpoint.factory.js';

export const ${domain.camel}Contract = {
  list: defineEndpoint({
    method: 'GET',
    path: '/v1/${domain.kebab}',
    query: ${entity.camel}ListQuerySchema,
    response: ${entity.camel}PageSchema,
  }),
  get: defineEndpoint({
    method: 'GET',
    path: '/v1/${domain.kebab}/:id',
    params: ${entity.camel}ParamsSchema,
    response: ${entity.camel}Schema,
  }),
  create: defineEndpoint({
    method: 'POST',
    path: '/v1/${domain.kebab}',
    body: create${entity.pascal}Schema,
    response: ${entity.camel}Schema,
  }),
  update: defineEndpoint({
    method: 'PATCH',
    path: '/v1/${domain.kebab}/:id',
    params: ${entity.camel}ParamsSchema,
    body: update${entity.pascal}Schema,
    response: ${entity.camel}Schema,
  }),
  remove: defineEndpoint({
    method: 'DELETE',
    path: '/v1/${domain.kebab}/:id',
    params: ${entity.camel}ParamsSchema,
    response: ${entity.camel}Schema,
  }),
} as const;
`;
}

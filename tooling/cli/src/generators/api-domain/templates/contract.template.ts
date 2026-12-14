import type { ApiDomainNames } from '../api-domain.types.js';

export function domainContractTemplate({ scope, domain, entity }: ApiDomainNames): string {
  return `import { ${entity.camel}ListQuerySchema, ${entity.camel}PageSchema } from '${scope}/schemas';

import { defineEndpoint } from './endpoint.factory.js';

export const ${domain.camel}Contract = {
  list: defineEndpoint({
    method: 'GET',
    path: '/v1/${domain.kebab}',
    query: ${entity.camel}ListQuerySchema,
    response: ${entity.camel}PageSchema,
  }),
} as const;
`;
}

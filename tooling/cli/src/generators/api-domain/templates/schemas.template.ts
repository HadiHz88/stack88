import type { ApiDomainNames } from '../api-domain.types.js';

export function entityConstantsTemplate({ entity }: ApiDomainNames): string {
  return `export const ${entity.constant}_NAME_MIN_LENGTH = 1;
export const ${entity.constant}_NAME_MAX_LENGTH = 120;
export const ${entity.constant}_SORT_FIELDS = ['name', 'createdAt'] as const;
export const ${entity.constant}_DEFAULT_SORT = '-createdAt';
`;
}

export function entitySchemaTemplate({ entity }: ApiDomainNames, owned: boolean): string {
  const ownedSchemas = `
export const create${entity.pascal}Schema = ${entity.camel}Schema.pick({ name: true });

export const update${entity.pascal}Schema = create${entity.pascal}Schema.partial();

export const ${entity.camel}ParamsSchema = z.object({ id: z.uuid() });
`;

  return `import { z } from 'zod';

import { pageQuerySchema, pageSchema, sortSchema } from './page.schema.js';
import {
  ${entity.constant}_DEFAULT_SORT,
  ${entity.constant}_NAME_MAX_LENGTH,
  ${entity.constant}_NAME_MIN_LENGTH,
  ${entity.constant}_SORT_FIELDS,
} from './${entity.kebab}.constants.js';

export const ${entity.camel}Schema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(${entity.constant}_NAME_MIN_LENGTH).max(${entity.constant}_NAME_MAX_LENGTH),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const ${entity.camel}ListQuerySchema = pageQuerySchema.extend({
  sort: sortSchema(${entity.constant}_SORT_FIELDS).default(${entity.constant}_DEFAULT_SORT),
});

export const ${entity.camel}PageSchema = pageSchema(${entity.camel}Schema);
${owned ? ownedSchemas : ''}`;
}

export function entityTypesTemplate({ entity }: ApiDomainNames, owned: boolean): string {
  const ownedImports = `
  create${entity.pascal}Schema,
  ${entity.camel}ParamsSchema,
  update${entity.pascal}Schema,`;
  const ownedTypes = `
export type Create${entity.pascal}Input = z.infer<typeof create${entity.pascal}Schema>;

export type Update${entity.pascal}Input = z.infer<typeof update${entity.pascal}Schema>;

export type ${entity.pascal}Params = z.infer<typeof ${entity.camel}ParamsSchema>;
`;

  return `import type { z } from 'zod';

import type {${owned ? ownedImports : ''}
  ${entity.camel}ListQuerySchema,
  ${entity.camel}PageSchema,
  ${entity.camel}Schema,
} from './${entity.kebab}.schema.js';

export type ${entity.pascal} = z.infer<typeof ${entity.camel}Schema>;

export type ${entity.pascal}ListQuery = z.infer<typeof ${entity.camel}ListQuerySchema>;

export type ${entity.pascal}Page = z.infer<typeof ${entity.camel}PageSchema>;
${owned ? ownedTypes : ''}`;
}

export function entitySchemaSpecTemplate({ entity }: ApiDomainNames): string {
  return `import { describe, expect, it } from 'vitest';

import { PAGE_SIZE_DEFAULT } from './page.constants.js';
import {
  ${entity.camel}ListQuerySchema,
  ${entity.camel}PageSchema,
  ${entity.camel}Schema,
} from './${entity.kebab}.schema.js';

const valid${entity.pascal} = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  name: 'Example',
  createdAt: '2026-08-25T10:00:00.000Z',
  updatedAt: '2026-08-25T10:00:00.000Z',
};

describe('${entity.camel}Schema', () => {
  it('accepts a well-formed ${entity.words}', () => {
    expect(${entity.camel}Schema.parse(valid${entity.pascal})).toEqual(valid${entity.pascal});
  });

  it('rejects a blank name', () => {
    expect(() => ${entity.camel}Schema.parse({ ...valid${entity.pascal}, name: '   ' })).toThrow();
  });

  it('rejects a non-uuid id', () => {
    expect(() => ${entity.camel}Schema.parse({ ...valid${entity.pascal}, id: '${entity.snake}_1' })).toThrow();
  });
});

describe('${entity.camel}ListQuerySchema', () => {
  it('defaults to the first page, newest first', () => {
    expect(${entity.camel}ListQuerySchema.parse({})).toEqual({
      page: 1,
      pageSize: PAGE_SIZE_DEFAULT,
      sort: '-createdAt',
    });
  });

  it('rejects a sort key outside the allowed fields', () => {
    expect(() => ${entity.camel}ListQuerySchema.parse({ sort: 'id' })).toThrow();
  });
});

describe('${entity.camel}PageSchema', () => {
  it('accepts an empty page', () => {
    const empty = { items: [], total: 0, page: 1, pageSize: PAGE_SIZE_DEFAULT };

    expect(${entity.camel}PageSchema.parse(empty)).toEqual(empty);
  });
});
`;
}

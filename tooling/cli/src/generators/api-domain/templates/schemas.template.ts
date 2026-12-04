import type { ApiDomainNames } from '../api-domain.types.js';

export function entityConstantsTemplate({ entity }: ApiDomainNames): string {
  return `export const ${entity.constant}_NAME_MIN_LENGTH = 1;
export const ${entity.constant}_NAME_MAX_LENGTH = 120;
`;
}

export function entitySchemaTemplate({ entity }: ApiDomainNames): string {
  return `import { z } from 'zod';

import { ${entity.constant}_NAME_MAX_LENGTH, ${entity.constant}_NAME_MIN_LENGTH } from './${entity.kebab}.constants.js';

export const ${entity.camel}Schema = z.object({
  id: z.uuid(),
  name: z.string().min(${entity.constant}_NAME_MIN_LENGTH).max(${entity.constant}_NAME_MAX_LENGTH),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const ${entity.camel}ListSchema = z.array(${entity.camel}Schema);
`;
}

export function entityTypesTemplate({ entity }: ApiDomainNames): string {
  return `import type { z } from 'zod';

import type { ${entity.camel}Schema } from './${entity.kebab}.schema.js';

export type ${entity.pascal} = z.infer<typeof ${entity.camel}Schema>;
`;
}

export function entitySchemaSpecTemplate({ entity }: ApiDomainNames): string {
  return `import { describe, expect, it } from 'vitest';

import { ${entity.camel}ListSchema, ${entity.camel}Schema } from './${entity.kebab}.schema.js';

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

  it('rejects an empty name', () => {
    expect(() => ${entity.camel}Schema.parse({ ...valid${entity.pascal}, name: '' })).toThrow();
  });

  it('rejects a non-uuid id', () => {
    expect(() => ${entity.camel}Schema.parse({ ...valid${entity.pascal}, id: '${entity.snake}_1' })).toThrow();
  });
});

describe('${entity.camel}ListSchema', () => {
  it('accepts an empty list', () => {
    expect(${entity.camel}ListSchema.parse([])).toEqual([]);
  });
});
`;
}

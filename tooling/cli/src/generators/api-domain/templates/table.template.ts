import type { ApiDomainNames } from '../api-domain.types.js';

export function tableTemplate({ domain }: ApiDomainNames): string {
  return `import { pgTable, text } from 'drizzle-orm/pg-core';

import { timestamps, uuidPrimaryKey } from './columns.js';

export const ${domain.camel} = pgTable('${domain.snake}', {
  id: uuidPrimaryKey(),
  name: text('name').notNull(),
  ...timestamps(),
});
`;
}

export function rowTypesTemplate({ domain, entity }: ApiDomainNames): string {
  return `import type { ${domain.camel} } from '../../database/schema/${domain.kebab}.js';

export type ${entity.pascal}Row = typeof ${domain.camel}.$inferSelect;
`;
}

export function rowUtilsTemplate({ scope, domain, entity }: ApiDomainNames): string {
  return `import { ${entity.camel}Schema, type ${entity.pascal} } from '${scope}/schemas';

import type { ${entity.pascal}Row } from './${domain.kebab}.types.js';

export function to${entity.pascal}Response(row: ${entity.pascal}Row): ${entity.pascal} {
  return ${entity.camel}Schema.parse({
    id: row.id,
    name: row.name,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}
`;
}

export function tableServiceTemplate({ scope, domain, entity }: ApiDomainNames): string {
  return `import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';

import type { ${entity.pascal} } from '${scope}/schemas';

import type { DrizzleDb } from '../../database/database.types.js';
import { ${domain.camel} } from '../../database/schema/${domain.kebab}.js';
import { to${entity.pascal}Response } from './${domain.kebab}.utils.js';

@Injectable()
export class ${domain.pascal}Service {
  constructor(@InjectDrizzle() private readonly db: DrizzleDb) {}

  async list(): Promise<${entity.pascal}[]> {
    const rows = await this.db.select().from(${domain.camel});

    return rows.map((row) => to${entity.pascal}Response(row));
  }
}
`;
}

export function tableServiceSpecTemplate({ domain }: ApiDomainNames): string {
  return `import { describe, expect, it } from 'vitest';

import type { DrizzleDb } from '../../database/database.types.js';
import { ${domain.pascal}Service } from './${domain.kebab}.service.js';

const row = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  name: 'Example',
  createdAt: new Date('2026-08-25T10:00:00.000Z'),
  updatedAt: new Date('2026-08-25T11:30:00.000Z'),
};

const db = { select: () => ({ from: () => Promise.resolve([row]) }) } as unknown as DrizzleDb;

describe('${domain.pascal}Service', () => {
  it('returns rows in the shape of the shared schema', async () => {
    await expect(new ${domain.pascal}Service(db).list()).resolves.toEqual([
      {
        id: row.id,
        name: 'Example',
        createdAt: '2026-08-25T10:00:00.000Z',
        updatedAt: '2026-08-25T11:30:00.000Z',
      },
    ]);
  });
});
`;
}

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

export function rowMapperTemplate({ scope, domain, entity }: ApiDomainNames): string {
  return `import { ${entity.camel}Schema, type ${entity.pascal} } from '${scope}/schemas';

import type { ${entity.pascal}Row } from './${domain.kebab}.types.js';

export function to${entity.pascal}(row: ${entity.pascal}Row): ${entity.pascal} {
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

import type { ${entity.pascal}ListQuery, ${entity.pascal}Page } from '${scope}/schemas';

import type { DrizzleDb } from '../../database/database.types.js';
import {
  containsFilter,
  orderBySort,
  pageWindow,
  toPage,
} from '../../database/pagination.utils.js';
import { ${domain.camel} } from '../../database/schema/${domain.kebab}.js';
import { to${entity.pascal} } from './${domain.kebab}.mapper.js';

@Injectable()
export class ${domain.pascal}Service {
  constructor(@InjectDrizzle() private readonly db: DrizzleDb) {}

  async list(query: ${entity.pascal}ListQuery): Promise<${entity.pascal}Page> {
    const where = containsFilter(${domain.camel}.name, query.q);
    const sortColumns = { name: ${domain.camel}.name, createdAt: ${domain.camel}.createdAt };
    const { limit, offset } = pageWindow(query);
    const [rows, total] = await Promise.all([
      this.db
        .select()
        .from(${domain.camel})
        .where(where)
        .orderBy(...orderBySort(query.sort, sortColumns, ${domain.camel}.id))
        .limit(limit)
        .offset(offset),
      this.db.$count(${domain.camel}, where),
    ]);

    return toPage(
      rows.map((row) => to${entity.pascal}(row)),
      total,
      query,
    );
  }
}
`;
}

export function rowMapperSpecTemplate({ domain, entity }: ApiDomainNames, owned: boolean): string {
  return `import { describe, expect, it } from 'vitest';

import { to${entity.pascal} } from './${domain.kebab}.mapper.js';

const row = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',${owned ? "\n  userId: '0b8e2f4a-6c1d-4e3b-9a7f-1d2c3b4a5e6f'," : ''}
  name: 'Example',
  createdAt: new Date('2026-08-25T10:00:00.000Z'),
  updatedAt: new Date('2026-08-25T11:30:00.000Z'),
};

describe('to${entity.pascal}', () => {
  it('writes the dates as ISO strings${owned ? ' and leaves the owner out' : ''}', () => {
    expect(to${entity.pascal}(row)).toEqual({
      id: row.id,
      name: 'Example',
      createdAt: '2026-08-25T10:00:00.000Z',
      updatedAt: '2026-08-25T11:30:00.000Z',
    });
  });

  it('refuses a row the contract would reject', () => {
    expect(() => to${entity.pascal}({ ...row, name: '' })).toThrow('name');
  });
});
`;
}

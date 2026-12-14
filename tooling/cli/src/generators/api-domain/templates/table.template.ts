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

import type { ${entity.pascal}ListQuery, ${entity.pascal}Page } from '${scope}/schemas';

import type { DrizzleDb } from '../../database/database.types.js';
import {
  containsFilter,
  orderBySort,
  pageWindow,
  toPage,
} from '../../database/pagination.utils.js';
import { ${domain.camel} } from '../../database/schema/${domain.kebab}.js';
import { to${entity.pascal}Response } from './${domain.kebab}.utils.js';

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
      rows.map((row) => to${entity.pascal}Response(row)),
      total,
      query,
    );
  }
}
`;
}

export function tableServiceSpecTemplate({ domain }: ApiDomainNames): string {
  return `import { getDrizzleToken } from '@nestjs/drizzle';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';

import { ${domain.pascal}Service } from './${domain.kebab}.service.js';

const row = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  name: 'Example',
  createdAt: new Date('2026-08-25T10:00:00.000Z'),
  updatedAt: new Date('2026-08-25T11:30:00.000Z'),
};

async function serviceReturning(rows: (typeof row)[], total: number) {
  const select = {
    from() { return this; },
    where() { return this; },
    orderBy() { return this; },
    limit() { return this; },
    offset: () => Promise.resolve(rows),
  };
  const moduleRef = await Test.createTestingModule({
    providers: [
      ${domain.pascal}Service,
      {
        provide: getDrizzleToken(),
        useValue: { select: () => select, $count: () => Promise.resolve(total) },
      },
    ],
  }).compile();

  return moduleRef.get(${domain.pascal}Service);
}

describe('${domain.pascal}Service', () => {
  it('returns a page of rows in the shape of the shared schema', async () => {
    const service = await serviceReturning([row], 1);

    await expect(service.list({ page: 1, pageSize: 20, sort: '-createdAt' })).resolves.toEqual({
      items: [
        {
          id: row.id,
          name: 'Example',
          createdAt: '2026-08-25T10:00:00.000Z',
          updatedAt: '2026-08-25T11:30:00.000Z',
        },
      ],
      total: 1,
      page: 1,
      pageSize: 20,
    });
  });

  it('keeps the total when the page is past the end', async () => {
    const service = await serviceReturning([], 1);

    await expect(service.list({ page: 5, pageSize: 20, sort: 'name' })).resolves.toEqual({
      items: [],
      total: 1,
      page: 5,
      pageSize: 20,
    });
  });
});
`;
}

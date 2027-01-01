import type { ApiDomainNames } from '../api-domain.types.js';

function serviceImports({ scope, domain, entity }: ApiDomainNames): string {
  return `import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq } from 'drizzle-orm';

import type {
  Create${entity.pascal}Input,
  ${entity.pascal},
  ${entity.pascal}ListQuery,
  ${entity.pascal}Page,
  Update${entity.pascal}Input,
} from '${scope}/schemas';

import type { DrizzleDb } from '../../database/database.types.js';
import {
  containsFilter,
  orderBySort,
  pageWindow,
  toPage,
} from '../../database/pagination.utils.js';
import { ${domain.camel} } from '../../database/schema/${domain.kebab}.js';
import { to${entity.pascal} } from './${domain.kebab}.mapper.js';
`;
}

function listMethod({ domain, entity }: ApiDomainNames): string {
  const table = domain.camel;

  return `async list(userId: string, query: ${entity.pascal}ListQuery): Promise<${entity.pascal}Page> {
    const where = and(eq(${table}.userId, userId), containsFilter(${table}.name, query.q));
    const sortColumns = { name: ${table}.name, createdAt: ${table}.createdAt };
    const { limit, offset } = pageWindow(query);
    const [rows, total] = await Promise.all([
      this.db
        .select()
        .from(${table})
        .where(where)
        .orderBy(...orderBySort(query.sort, sortColumns, ${table}.id))
        .limit(limit)
        .offset(offset),
      this.db.$count(${table}, where),
    ]);

    return toPage(
      rows.map((row) => to${entity.pascal}(row)),
      total,
      query,
    );
  }`;
}

export function ownedServiceTemplate(names: ApiDomainNames): string {
  const { domain, entity } = names;
  const table = domain.camel;
  const found = `if (!row) {
      throw new NotFoundException();
    }

    return to${entity.pascal}(row);`;

  return `${serviceImports(names)}
// Every query names the owner, so a ${entity.words} of someone else answers 404, like one that
// never existed.
@Injectable()
export class ${domain.pascal}Service {
  constructor(@InjectDrizzle() private readonly db: DrizzleDb) {}

  ${listMethod(names)}

  async get(userId: string, id: string): Promise<${entity.pascal}> {
    const [row] = await this.db
      .select()
      .from(${table})
      .where(and(eq(${table}.id, id), eq(${table}.userId, userId)));
    ${found}
  }

  async create(userId: string, input: Create${entity.pascal}Input): Promise<${entity.pascal}> {
    const [row] = await this.db
      .insert(${table})
      .values({ ...input, userId })
      .returning();
    if (!row) {
      throw new Error('Insert into ${domain.snake} returned no row.');
    }

    return to${entity.pascal}(row);
  }

  async update(userId: string, id: string, input: Update${entity.pascal}Input): Promise<${entity.pascal}> {
    const [row] = await this.db
      .update(${table})
      .set(input)
      .where(and(eq(${table}.id, id), eq(${table}.userId, userId)))
      .returning();
    ${found}
  }

  async remove(userId: string, id: string): Promise<${entity.pascal}> {
    const [row] = await this.db
      .delete(${table})
      .where(and(eq(${table}.id, id), eq(${table}.userId, userId)))
      .returning();
    ${found}
  }
}
`;
}

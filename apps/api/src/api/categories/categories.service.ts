import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';

import type {
  Category,
  CategoryListQuery,
  CategoryPage,
  SaveCategoryInput,
} from '@stack88/schemas';

import type { DrizzleDb } from '../../database/database.types.js';
import {
  containsFilter,
  orderBySort,
  pageWindow,
  toPage,
} from '../../database/pagination.utils.js';
import { categories } from '../../database/schema/categories.js';
import { toSlug } from '../../database/slug.utils.js';
import { toCategory } from './categories.mapper.js';
import type { CategoryRow } from './categories.types.js';
import { toCategoryWriteError } from './categories.utils.js';

@Injectable()
export class CategoriesService {
  constructor(@InjectDrizzle() private readonly db: DrizzleDb) {}

  async list(query: CategoryListQuery): Promise<CategoryPage> {
    const where = containsFilter(categories.name, query.q);
    const sortColumns = { name: categories.name, createdAt: categories.createdAt };
    const { limit, offset } = pageWindow(query);
    const [rows, total] = await Promise.all([
      this.db
        .select()
        .from(categories)
        .where(where)
        .orderBy(...orderBySort(query.sort, sortColumns, categories.id))
        .limit(limit)
        .offset(offset),
      this.db.$count(categories, where),
    ]);

    return toPage(
      rows.map((row) => toCategory(row)),
      total,
      query,
    );
  }

  async create({ name }: SaveCategoryInput): Promise<Category> {
    try {
      const [row] = await this.db
        .insert(categories)
        .values({ name, slug: toSlug(name) })
        .returning();

      return this.found(row);
    } catch (error) {
      throw toCategoryWriteError(error);
    }
  }

  // The slug stays as it was, so links that filter by it keep working.
  async rename(id: string, { name }: SaveCategoryInput): Promise<Category> {
    try {
      const [row] = await this.db
        .update(categories)
        .set({ name })
        .where(eq(categories.id, id))
        .returning();

      return this.found(row);
    } catch (error) {
      throw toCategoryWriteError(error);
    }
  }

  async remove(id: string): Promise<Category> {
    const [row] = await this.db.delete(categories).where(eq(categories.id, id)).returning();

    return this.found(row);
  }

  private found(row: CategoryRow | undefined): Category {
    if (row === undefined) {
      throw new NotFoundException();
    }

    return toCategory(row);
  }
}

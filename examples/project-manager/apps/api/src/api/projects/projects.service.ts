import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq } from 'drizzle-orm';

import type {
  CreateProjectInput,
  Project,
  ProjectListQuery,
  ProjectPage,
} from '@project-manager/schemas';

import type { DrizzleDb } from '../../database/database.types.js';
import {
  containsFilter,
  orderBySort,
  pageWindow,
  toPage,
} from '../../database/pagination.utils.js';
import { projects } from '../../database/schema/projects.js';
import { toProject } from './projects.mapper.js';

@Injectable()
export class ProjectsService {
  constructor(@InjectDrizzle() private readonly db: DrizzleDb) {}

  async list(userId: string, query: ProjectListQuery): Promise<ProjectPage> {
    const where = and(eq(projects.userId, userId), containsFilter(projects.name, query.q));
    const sortColumns = { name: projects.name, createdAt: projects.createdAt };
    const { limit, offset } = pageWindow(query);
    const [rows, total] = await Promise.all([
      this.db
        .select()
        .from(projects)
        .where(where)
        .orderBy(...orderBySort(query.sort, sortColumns, projects.id))
        .limit(limit)
        .offset(offset),
      this.db.$count(projects, where),
    ]);

    return toPage(
      rows.map((row) => toProject(row)),
      total,
      query,
    );
  }

  async get(userId: string, id: string): Promise<Project> {
    const [row] = await this.db
      .select()
      .from(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, userId)));
    if (!row) {
      throw new NotFoundException();
    }

    return toProject(row);
  }

  async create(userId: string, input: CreateProjectInput): Promise<Project> {
    const [row] = await this.db
      .insert(projects)
      .values({ userId, ...input })
      .returning();
    if (!row) {
      throw new Error('Insert into projects returned no row.');
    }

    return toProject(row);
  }

  async remove(userId: string, id: string): Promise<Project> {
    const [row] = await this.db
      .delete(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, userId)))
      .returning();
    if (!row) {
      throw new NotFoundException();
    }

    return toProject(row);
  }
}

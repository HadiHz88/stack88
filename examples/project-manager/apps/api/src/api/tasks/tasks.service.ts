import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, eq, inArray } from 'drizzle-orm';

import type { CreateTaskInput, Task, UpdateTaskInput } from '@project-manager/schemas';

import type { DrizzleDb } from '../../database/database.types.js';
import { projects } from '../../database/schema/projects.js';
import { tasks } from '../../database/schema/tasks.js';
import { toTask } from './tasks.mapper.js';

@Injectable()
export class TasksService {
  constructor(@InjectDrizzle() private readonly db: DrizzleDb) {}

  async list(userId: string, projectId: string): Promise<Task[]> {
    await this.requireProject(userId, projectId);
    const rows = await this.db
      .select()
      .from(tasks)
      .where(eq(tasks.projectId, projectId))
      .orderBy(asc(tasks.createdAt), asc(tasks.id));

    return rows.map((row) => toTask(row));
  }

  async create(userId: string, projectId: string, input: CreateTaskInput): Promise<Task> {
    await this.requireProject(userId, projectId);
    const [row] = await this.db
      .insert(tasks)
      .values({ projectId, ...input })
      .returning();
    if (!row) {
      throw new Error('Insert into tasks returned no row.');
    }

    return toTask(row);
  }

  async update(userId: string, id: string, input: UpdateTaskInput): Promise<Task> {
    const [row] = await this.db
      .update(tasks)
      .set(input)
      .where(this.ownTask(userId, id))
      .returning();
    if (!row) {
      throw new NotFoundException();
    }

    return toTask(row);
  }

  async remove(userId: string, id: string): Promise<Task> {
    const [row] = await this.db.delete(tasks).where(this.ownTask(userId, id)).returning();
    if (!row) {
      throw new NotFoundException();
    }

    return toTask(row);
  }

  private async requireProject(userId: string, projectId: string): Promise<void> {
    const found = await this.db.$count(
      projects,
      and(eq(projects.id, projectId), eq(projects.userId, userId)),
    );
    if (found === 0) {
      throw new NotFoundException();
    }
  }

  // A task has no owner of its own: it belongs to whoever owns its project.
  private ownTask(userId: string, id: string) {
    const ownProjects = this.db
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.userId, userId));

    return and(eq(tasks.id, id), inArray(tasks.projectId, ownProjects));
  }
}

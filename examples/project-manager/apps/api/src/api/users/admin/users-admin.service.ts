import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, inArray, or } from 'drizzle-orm';

import {
  ADMIN_ROLE,
  ERROR_CODES,
  type BulkResult,
  type ManagedUserListQuery,
  type ManagedUserPage,
  type SetUsersRole,
  type UsersSelection,
} from '@project-manager/schemas';

import { AuthSessionsService } from '../../../core/auth/auth-sessions.service.js';
import type { DrizzleDb, UserRecord } from '../../../database/database.types.js';
import {
  containsFilter,
  orderBySort,
  pageWindow,
  toPage,
} from '../../../database/pagination.utils.js';
import { users } from '../../../database/schema/users.js';
import { toManagedUser } from './users-admin.mapper.js';
import type { AdminPatch } from './users-admin.types.js';

// Each action is one UPDATE over every selected id, so a bulk change lands whole or not at all;
// sessions are only touched once it has.
@Injectable()
export class UsersAdminService {
  constructor(
    @InjectDrizzle() private readonly db: DrizzleDb,
    private readonly sessions: AuthSessionsService,
  ) {}

  async list(query: ManagedUserListQuery): Promise<ManagedUserPage> {
    const search = or(containsFilter(users.name, query.q), containsFilter(users.email, query.q));
    const where = query.role === undefined ? search : and(search, eq(users.role, query.role));
    const sortColumns = {
      name: users.name,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
    };
    const { limit, offset } = pageWindow(query);
    const [rows, total] = await Promise.all([
      this.db
        .select()
        .from(users)
        .where(where)
        .orderBy(...orderBySort(query.sort, sortColumns, users.id))
        .limit(limit)
        .offset(offset),
      this.db.$count(users, where),
    ]);

    return toPage(
      rows.map((row) => toManagedUser(row)),
      total,
      query,
    );
  }

  async setRole(actorId: string, { userIds, role }: SetUsersRole): Promise<BulkResult> {
    if (role !== ADMIN_ROLE) {
      this.refuseSelf(actorId, userIds);
    }

    const updated = await this.update(userIds, { role });
    await Promise.all(updated.map((user) => this.sessions.refresh(user)));

    return { updated: updated.length };
  }

  async ban(actorId: string, { userIds }: UsersSelection): Promise<BulkResult> {
    this.refuseSelf(actorId, userIds);

    const updated = await this.update(userIds, { banned: true, banReason: null, banExpires: null });
    await Promise.all(updated.map((user) => this.sessions.revoke(user.id)));

    return { updated: updated.length };
  }

  async unban({ userIds }: UsersSelection): Promise<BulkResult> {
    const updated = await this.update(userIds, {
      banned: false,
      banReason: null,
      banExpires: null,
    });

    return { updated: updated.length };
  }

  private refuseSelf(actorId: string, userIds: readonly string[]): void {
    if (userIds.includes(actorId)) {
      throw new BadRequestException(undefined, { errorCode: ERROR_CODES.CANNOT_MODIFY_SELF });
    }
  }

  private update(userIds: readonly string[], patch: AdminPatch): Promise<UserRecord[]> {
    return this.db
      .update(users)
      .set(patch)
      .where(inArray(users.id, [...userIds]))
      .returning();
  }
}

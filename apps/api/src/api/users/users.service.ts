import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, or } from 'drizzle-orm';

import {
  managedUserSchema,
  userSchema,
  type ManagedUser,
  type ManagedUserListQuery,
  type ManagedUserPage,
  type User,
} from '@stack88/schemas';

import { AuthSessionsService } from '../../core/auth/auth-sessions.service.js';
import type { SessionUser } from '../../core/auth/auth.types.js';
import type { DrizzleDb, UserRecord } from '../../database/database.types.js';
import {
  containsFilter,
  orderBySort,
  pageWindow,
  toPage,
} from '../../database/pagination.utils.js';
import { users } from '../../database/schema/users.js';
import type { UserRecordPatch } from './users.types.js';
import { toIsoString } from './users.utils.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectDrizzle() private readonly db: DrizzleDb,
    private readonly sessions: AuthSessionsService,
  ) {}

  toResponse(user: SessionUser): User {
    return userSchema.parse({
      id: user.id,
      email: user.email,
      name: user.name,
      image: user.image ?? null,
      role: user.role ?? null,
      createdAt: toIsoString(user.createdAt),
      updatedAt: toIsoString(user.updatedAt),
    });
  }

  toManagedResponse(user: UserRecord): ManagedUser {
    return managedUserSchema.parse({
      ...this.toResponse(user),
      banned: user.banned ?? false,
    });
  }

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
      rows.map((row) => this.toManagedResponse(row)),
      total,
      query,
    );
  }

  async update(userId: string, patch: UserRecordPatch): Promise<UserRecord> {
    const [updated] = await this.db
      .update(users)
      .set(patch)
      .where(eq(users.id, userId))
      .returning();

    if (updated === undefined) {
      throw new NotFoundException();
    }

    await this.sessions.refresh(updated);

    return updated;
  }
}

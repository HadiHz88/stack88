import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { inArray } from 'drizzle-orm';

import {
  ADMIN_ROLE,
  ERROR_CODES,
  type BulkResult,
  type SetUsersRole,
  type UsersSelection,
} from '@stack88/schemas';

import { AuthSessionsService } from '../../core/auth/auth-sessions.service.js';
import type { DrizzleDb, UserRecord } from '../../database/database.types.js';
import { users } from '../../database/schema/users.js';
import type { AdminPatch } from './users.types.js';

// Each action is one UPDATE over every selected id, so a bulk change lands whole or not at all;
// sessions are only touched once it has.
@Injectable()
export class UsersAdminService {
  constructor(
    @InjectDrizzle() private readonly db: DrizzleDb,
    private readonly sessions: AuthSessionsService,
  ) {}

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

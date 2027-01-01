import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { asc, eq, inArray } from 'drizzle-orm';

import { ADMIN_ROLE, ERROR_CODES } from '@project-manager/schemas';

import { AuthSessionsService } from '../../core/auth/auth-sessions.service.js';
import type { DrizzleDb, UserRecord } from '../../database/database.types.js';
import { users } from '../../database/schema/users.js';
import type { UserRecordPatch } from './users.types.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectDrizzle() private readonly db: DrizzleDb,
    private readonly sessions: AuthSessionsService,
  ) {}

  // The row itself: the user on a session is a copy, and lacks what auth keeps to itself.
  async get(userId: string): Promise<UserRecord> {
    const [user] = await this.db.select().from(users).where(eq(users.id, userId));

    if (user === undefined) {
      throw new NotFoundException();
    }

    return user;
  }

  async hasEmail(email: string): Promise<boolean> {
    return (await this.db.$count(users, eq(users.email, email))) > 0;
  }

  async imagesById(userIds: readonly string[]): Promise<Map<string, string | null>> {
    const rows = await this.db
      .select({ id: users.id, image: users.image })
      .from(users)
      .where(inArray(users.id, [...new Set(userIds)]));

    return new Map(rows.map(({ id, image }) => [id, image]));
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

  // Everything else that belongs to the user goes with the row, through `onDelete: 'cascade'`.
  async delete(userId: string): Promise<void> {
    await this.db.transaction(async (tx) => {
      // Locked, so two admins leaving at the same moment cannot each count on the other.
      const admins = await tx
        .select({ id: users.id, banned: users.banned })
        .from(users)
        .where(eq(users.role, ADMIN_ROLE))
        .orderBy(asc(users.id))
        .for('update');
      const isAdmin = admins.some(({ id }) => id === userId);
      const hasSuccessor = admins.some(({ id, banned }) => id !== userId && banned !== true);

      if (isAdmin && !hasSuccessor) {
        throw new ConflictException(undefined, { errorCode: ERROR_CODES.LAST_ADMIN });
      }

      await tx.delete(users).where(eq(users.id, userId));
    });

    // The cascade ended the sessions in Postgres; copies cached in Redis would still be accepted.
    await this.sessions.revoke(userId);
  }
}

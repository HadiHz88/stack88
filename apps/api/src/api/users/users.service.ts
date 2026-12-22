import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq, inArray } from 'drizzle-orm';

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
}

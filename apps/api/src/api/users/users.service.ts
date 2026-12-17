import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';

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

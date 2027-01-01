import { Injectable } from '@nestjs/common';
import { AuthService } from '@thallesp/nestjs-better-auth';

import type { UserRecord } from '../../database/database.types.js';
import type { Auth } from './auth.types.js';

// The users module writes the user row itself; this is how it tells auth. Sessions cached in
// secondary storage (Redis) hold a copy of the user, so without a refresh they would keep the old
// name, image or role until they expire.
@Injectable()
export class AuthSessionsService {
  constructor(private readonly auth: AuthService<Auth>) {}

  async refresh(user: UserRecord): Promise<void> {
    const { internalAdapter } = await this.auth.instance.$context;

    await internalAdapter.refreshUserSessions(user);
  }

  async revoke(userId: string): Promise<void> {
    const { internalAdapter } = await this.auth.instance.$context;

    await internalAdapter.deleteUserSessions(userId);
  }
}

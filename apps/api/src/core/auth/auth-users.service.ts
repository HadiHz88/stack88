import { Injectable } from '@nestjs/common';
import { AuthService } from '@thallesp/nestjs-better-auth';

import type { Auth, SessionUser } from './auth.types.js';

// Writes go through better-auth rather than Drizzle so sessions cached in secondary storage
// (Redis) are refreshed with the new user; a direct update would leave them stale.
@Injectable()
export class AuthUsersService {
  constructor(private readonly auth: AuthService<Auth>) {}

  async setImage(userId: string, image: string | null): Promise<SessionUser> {
    const { internalAdapter } = await this.auth.instance.$context;

    return internalAdapter.updateUser(userId, { image });
  }
}

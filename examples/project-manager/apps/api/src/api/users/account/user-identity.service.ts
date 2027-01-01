import type { IncomingHttpHeaders } from 'node:http';
import { Injectable } from '@nestjs/common';

import type { CodeSent, IdentityProof, IdentityRequirement } from '@project-manager/schemas';

import { AuthIdentityService } from '../../../core/auth/auth-identity.service.js';
import type { UserRecord } from '../../../database/database.types.js';
import { UsersService } from '../users.service.js';

@Injectable()
export class UserIdentityService {
  constructor(
    private readonly users: UsersService,
    private readonly identity: AuthIdentityService,
  ) {}

  async requirement(userId: string): Promise<IdentityRequirement> {
    return this.identity.requirement(await this.users.get(userId));
  }

  async sendCode(userId: string, headers: IncomingHttpHeaders): Promise<CodeSent> {
    return this.identity.sendCode(await this.users.get(userId), headers['accept-language']);
  }

  async confirm(
    userId: string,
    proof: IdentityProof,
    headers: IncomingHttpHeaders,
  ): Promise<UserRecord> {
    const user = await this.users.get(userId);
    await this.identity.verify(user, proof, headers);

    return user;
  }
}

import { Injectable } from '@nestjs/common';

import { userSchema, type User } from '@monostack-kit/schemas';

import type { SessionUser } from '../../core/auth/auth.types.js';
import { toIsoString } from './users.utils.js';

@Injectable()
export class UsersService {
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
}

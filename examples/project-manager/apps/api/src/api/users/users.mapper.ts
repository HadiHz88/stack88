import { userSchema, type User } from '@project-manager/schemas';

import type { SessionUser } from '../../core/auth/auth.types.js';

export function toUser(user: SessionUser): User {
  return userSchema.parse({
    id: user.id,
    email: user.email,
    name: user.name,
    image: user.image ?? null,
    role: user.role ?? null,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  });
}

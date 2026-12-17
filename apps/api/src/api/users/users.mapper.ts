import { userSchema, type User } from '@stack88/schemas';

import type { SessionUser } from '../../core/auth/auth.types.js';

function toIsoString(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value;

  if (Number.isNaN(date.getTime())) {
    throw new TypeError(`Invalid date value: ${String(value)}`);
  }

  return date.toISOString();
}

export function toUser(user: SessionUser): User {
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

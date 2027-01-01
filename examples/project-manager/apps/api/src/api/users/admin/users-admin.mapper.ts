import { managedUserSchema, type ManagedUser } from '@project-manager/schemas';

import type { UserRecord } from '../../../database/database.types.js';
import { toUser } from '../users.mapper.js';

export function toManagedUser(user: UserRecord): ManagedUser {
  return managedUserSchema.parse({ ...toUser(user), banned: user.banned ?? false });
}

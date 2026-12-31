import { eq } from 'drizzle-orm';

import { ADMIN_ROLE } from '@project-manager/schemas';

import type { DrizzleDb, UserRecord } from './database.types.js';
import { users } from './schema/users.js';

export async function makeAdmin(db: DrizzleDb, email: string): Promise<UserRecord | undefined> {
  const [user] = await db
    .update(users)
    .set({ role: ADMIN_ROLE })
    // better-auth stores every address in lower case.
    .where(eq(users.email, email.toLowerCase()))
    .returning();

  return user;
}

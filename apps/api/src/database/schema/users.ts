import { boolean, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

import { USER_EMAIL_CONSTRAINT } from '../constraints.constants.js';
import { timestamps, uuidPrimaryKey } from './columns.js';

export const users = pgTable('users', {
  id: uuidPrimaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(USER_EMAIL_CONSTRAINT),
  emailVerified: boolean('email_verified').default(false).notNull(),
  image: text('image'),
  role: text('role'),
  banned: boolean('banned').default(false),
  banReason: text('ban_reason'),
  banExpires: timestamp('ban_expires', { withTimezone: true }),
  twoFactorEnabled: boolean('two_factor_enabled').default(false),
  ...timestamps(),
});

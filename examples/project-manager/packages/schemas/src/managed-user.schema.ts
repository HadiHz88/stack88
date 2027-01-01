import { z } from 'zod';

import {
  MANAGED_USER_DEFAULT_SORT,
  MANAGED_USER_SORT_FIELDS,
  USER_BULK_MAX,
  USER_ROLES,
} from './managed-user.constants.js';
import { pageQuerySchema, pageSchema, sortSchema } from './page.schema.js';
import { userSchema } from './user.schema.js';

export const userRoleSchema = z.enum(USER_ROLES);

export const managedUserSchema = userSchema.extend({
  banned: z.boolean(),
});

export const managedUserListQuerySchema = pageQuerySchema.extend({
  sort: sortSchema(MANAGED_USER_SORT_FIELDS).default(MANAGED_USER_DEFAULT_SORT),
  role: userRoleSchema.optional(),
});

export const managedUserPageSchema = pageSchema(managedUserSchema);

export const usersSelectionSchema = z.object({
  userIds: z.array(z.uuid()).min(1).max(USER_BULK_MAX),
});

export const setUsersRoleSchema = usersSelectionSchema.extend({
  role: userRoleSchema,
});

export const bulkResultSchema = z.object({
  updated: z.number().int().min(0),
});

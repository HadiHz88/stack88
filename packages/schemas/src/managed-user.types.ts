import type { z } from 'zod';

import type {
  bulkResultSchema,
  managedUserListQuerySchema,
  managedUserPageSchema,
  managedUserSchema,
  setUsersRoleSchema,
  userRoleSchema,
  usersSelectionSchema,
} from './managed-user.schema.js';

export type UserRole = z.infer<typeof userRoleSchema>;

export type ManagedUser = z.infer<typeof managedUserSchema>;

export type ManagedUserListQuery = z.infer<typeof managedUserListQuerySchema>;

export type ManagedUserPage = z.infer<typeof managedUserPageSchema>;

export type UsersSelection = z.infer<typeof usersSelectionSchema>;

export type SetUsersRole = z.infer<typeof setUsersRoleSchema>;

export type BulkResult = z.infer<typeof bulkResultSchema>;

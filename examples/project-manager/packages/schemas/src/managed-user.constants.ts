export const ADMIN_ROLE = 'admin';
export const DEFAULT_USER_ROLE = 'user';
export const USER_ROLES = [DEFAULT_USER_ROLE, ADMIN_ROLE] as const;

export const MANAGED_USER_SORT_FIELDS = ['name', 'email', 'role', 'createdAt'] as const;
export const MANAGED_USER_DEFAULT_SORT = '-createdAt';

export const USER_BULK_MAX = 100;

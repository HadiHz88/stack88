import { describe, expect, it } from 'vitest';

import type { AdminUser } from '$/features/users/model/admin-users.types';

import { adminUsersListQuery, parseRoleFilter, suggestedBulkRole } from './admin-users.utils';

function adminUser(id: string, role: AdminUser['role']): AdminUser {
  const at = '2026-01-01T00:00:00.000Z';

  return {
    id,
    name: id,
    email: `${id}@example.com`,
    role,
    banned: false,
    createdAt: at,
    updatedAt: at,
  };
}

describe('adminUsersListQuery', () => {
  it('lists the newest users first by default', () => {
    expect(adminUsersListQuery({})).toEqual({
      page: undefined,
      pageSize: undefined,
      q: undefined,
      role: undefined,
      sort: '-createdAt',
    });
  });

  it('passes the page, sort, search and role straight through', () => {
    expect(
      adminUsersListQuery({ page: 3, pageSize: 10, sort: '-name', q: 'grace@', role: 'admin' }),
    ).toEqual({ page: 3, pageSize: 10, sort: '-name', q: 'grace@', role: 'admin' });
  });

  it('falls back to the default for a sort the API does not offer', () => {
    expect(adminUsersListQuery({ sort: 'password' }).sort).toBe('-createdAt');
  });
});

describe('parseRoleFilter', () => {
  it('keeps known roles and clears anything else', () => {
    expect(parseRoleFilter('admin')).toBe('admin');
    expect(parseRoleFilter('')).toBeUndefined();
  });
});

describe('suggestedBulkRole', () => {
  it('suggests user for a selection of admins and admin otherwise', () => {
    expect(suggestedBulkRole([adminUser('a', 'admin'), adminUser('b', 'admin')])).toBe('user');
    expect(suggestedBulkRole([adminUser('a', 'admin'), adminUser('b', 'user')])).toBe('admin');
  });
});

import { describe, expect, it } from 'vitest';

import type { AdminUser } from '$/features/auth/model/auth.types';

import {
  adminUsersListQuery,
  parseRoleFilter,
  settleEach,
  suggestedBulkRole,
} from './admin-users.utils';

function adminUser(id: string, role: AdminUser['role']): AdminUser {
  return { id, name: id, email: `${id}@example.com`, role, banned: false, createdAt: new Date() };
}

describe('adminUsersListQuery', () => {
  it('lists the newest users first by default', () => {
    expect(adminUsersListQuery({})).toEqual({
      limit: 20,
      offset: 0,
      sortBy: 'createdAt',
      sortDirection: 'desc',
    });
  });

  it('turns the page, sort, search and role into better-auth options', () => {
    expect(
      adminUsersListQuery({ page: 3, pageSize: 10, sort: 'name', q: 'grace@', role: 'admin' }),
    ).toEqual({
      limit: 10,
      offset: 20,
      sortBy: 'name',
      sortDirection: 'asc',
      searchValue: 'grace@',
      searchField: 'email',
      searchOperator: 'contains',
      filterField: 'role',
      filterValue: 'admin',
      filterOperator: 'eq',
    });
  });

  it('searches names when the query is not an email', () => {
    expect(adminUsersListQuery({ q: 'grace' })).toMatchObject({ searchField: 'name' });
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

describe('settleEach', () => {
  it('runs every request and counts the ones that failed', async () => {
    const users = [adminUser('a', 'user'), adminUser('b', 'user'), adminUser('c', 'user')];

    await expect(
      settleEach(users, (user) =>
        Promise.resolve({ error: user.id === 'b' ? { status: 500 } : null }),
      ),
    ).resolves.toEqual({ updated: 2, failed: 1 });
  });
});

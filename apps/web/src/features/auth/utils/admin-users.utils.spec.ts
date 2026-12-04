import { describe, expect, it } from 'vitest';

import { adminUsersListQuery, parseRoleFilter } from './admin-users.utils';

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

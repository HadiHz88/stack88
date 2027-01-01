import { describe, expect, it } from 'vitest';

import { USER_BULK_MAX } from './managed-user.constants.js';
import {
  managedUserListQuerySchema,
  managedUserSchema,
  setUsersRoleSchema,
  usersSelectionSchema,
} from './managed-user.schema.js';
import { PAGE_SIZE_DEFAULT } from './page.constants.js';

const id = '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13';

describe('managedUserSchema', () => {
  it('requires the banned flag on top of the user', () => {
    const user = {
      id,
      email: 'ada@example.com',
      name: 'Ada',
      role: 'admin',
      createdAt: '2026-08-25T10:00:00.000Z',
      updatedAt: '2026-08-25T10:00:00.000Z',
    };

    expect(() => managedUserSchema.parse(user)).toThrow();
    expect(managedUserSchema.parse({ ...user, banned: false }).banned).toBe(false);
  });
});

describe('managedUserListQuerySchema', () => {
  it('defaults to the newest first with no role filter', () => {
    expect(managedUserListQuerySchema.parse({})).toEqual({
      page: 1,
      pageSize: PAGE_SIZE_DEFAULT,
      sort: '-createdAt',
    });
  });

  it('sorts by email and filters by a known role only', () => {
    expect(managedUserListQuerySchema.parse({ sort: '-email', role: 'admin' })).toMatchObject({
      sort: '-email',
      role: 'admin',
    });
    expect(() => managedUserListQuerySchema.parse({ role: 'owner' })).toThrow();
    expect(() => managedUserListQuerySchema.parse({ sort: 'banned' })).toThrow();
  });
});

describe('usersSelectionSchema', () => {
  it('takes between one and the bulk cap of ids', () => {
    expect(() => usersSelectionSchema.parse({ userIds: [] })).toThrow();
    expect(() =>
      usersSelectionSchema.parse({ userIds: Array.from({ length: USER_BULK_MAX + 1 }, () => id) }),
    ).toThrow();
    expect(() => usersSelectionSchema.parse({ userIds: ['user_1'] })).toThrow();
  });
});

describe('setUsersRoleSchema', () => {
  it('accepts a known role only', () => {
    expect(setUsersRoleSchema.parse({ userIds: [id], role: 'user' }).role).toBe('user');
    expect(() => setUsersRoleSchema.parse({ userIds: [id], role: 'root' })).toThrow();
  });
});

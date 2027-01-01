import { describe, expect, it } from 'vitest';

import type { UserRecord } from '../../../database/database.types.js';
import { toManagedUser } from './users-admin.mapper.js';

const record: UserRecord = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  email: 'ada@example.com',
  name: 'Ada Lovelace',
  emailVerified: false,
  image: null,
  role: 'user',
  createdAt: new Date('2026-08-25T10:00:00.000Z'),
  updatedAt: new Date('2026-08-25T11:30:00.000Z'),
  banned: null,
  banReason: null,
  banExpires: null,
  twoFactorEnabled: false,
};

describe('toManagedUser', () => {
  it('reads a missing banned flag as not banned', () => {
    expect(toManagedUser(record).banned).toBe(false);
  });
});

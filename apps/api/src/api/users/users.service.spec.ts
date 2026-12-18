import { NotFoundException } from '@nestjs/common';
import { getDrizzleToken } from '@nestjs/drizzle';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthSessionsService } from '../../core/auth/auth-sessions.service.js';
import type { UserRecord } from '../../database/database.types.js';
import { UsersService } from './users.service.js';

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

describe('UsersService', () => {
  let service: UsersService;
  let returned: UserRecord[];
  const refresh = vi.fn<AuthSessionsService['refresh']>(() => Promise.resolve());

  beforeEach(async () => {
    returned = [];
    refresh.mockClear();
    const update = {
      set() {
        return this;
      },
      where() {
        return this;
      },
      returning: () => Promise.resolve(returned),
    };
    const moduleRef = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getDrizzleToken(), useValue: { update: () => update } },
        { provide: AuthSessionsService, useValue: { refresh } },
      ],
    }).compile();

    service = moduleRef.get(UsersService);
  });

  it('refreshes cached sessions with the row it wrote', async () => {
    returned = [{ ...record, name: 'Ada King' }];

    await expect(service.update(record.id, { name: 'Ada King' })).resolves.toMatchObject({
      name: 'Ada King',
    });
    expect(refresh).toHaveBeenCalledWith(returned[0]);
  });

  it('answers 404 when the user is gone, without touching sessions', async () => {
    await expect(service.update(record.id, { name: 'Ada King' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(refresh).not.toHaveBeenCalled();
  });
});

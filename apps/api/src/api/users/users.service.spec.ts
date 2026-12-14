import { NotFoundException } from '@nestjs/common';
import { getDrizzleToken } from '@nestjs/drizzle';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthSessionsService } from '../../core/auth/auth-sessions.service.js';
import type { SessionUser } from '../../core/auth/auth.types.js';
import type { UserRecord } from '../../database/database.types.js';
import { UsersService } from './users.service.js';

const sessionUser: SessionUser = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  email: 'ada@example.com',
  name: 'Ada Lovelace',
  emailVerified: false,
  image: null,
  role: 'user',
  createdAt: new Date('2026-08-25T10:00:00.000Z'),
  updatedAt: new Date('2026-08-25T11:30:00.000Z'),
};

const record: UserRecord = {
  ...sessionUser,
  image: null,
  role: 'user',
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

  it('serializes better-auth dates to ISO strings', () => {
    expect(service.toResponse(sessionUser)).toEqual({
      id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
      email: 'ada@example.com',
      name: 'Ada Lovelace',
      image: null,
      role: 'user',
      createdAt: '2026-08-25T10:00:00.000Z',
      updatedAt: '2026-08-25T11:30:00.000Z',
    });
  });

  it('drops fields the shared contract does not carry', () => {
    expect(service.toResponse(sessionUser)).not.toHaveProperty('emailVerified');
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

  it('rejects a session user the shared contract cannot describe', () => {
    const invalid: SessionUser = { ...sessionUser, id: 'user_1' };

    expect(() => service.toResponse(invalid)).toThrow(/UUID/i);
  });
});

describe('UsersService records', () => {
  it('reads a missing banned flag as not banned', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getDrizzleToken(), useValue: {} },
        { provide: AuthSessionsService, useValue: {} },
      ],
    }).compile();

    expect(moduleRef.get(UsersService).toManagedResponse(record).banned).toBe(false);
  });
});

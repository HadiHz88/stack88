import { BadRequestException } from '@nestjs/common';
import { getDrizzleToken } from '@nestjs/drizzle';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthSessionsService } from '../../../core/auth/auth-sessions.service.js';
import type { UserRecord } from '../../../database/database.types.js';
import { UsersAdminService } from './users-admin.service.js';

const ACTOR_ID = '0b8e8a0e-4f3a-4c1e-9a52-3f0d2b7c9e11';
const TARGET_IDS = ['5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13', '9d1c2b3a-4e5f-4a6b-8c7d-0e1f2a3b4c5d'];

function recordFor(id: string): UserRecord {
  return {
    id,
    name: 'Someone',
    email: `${id}@example.com`,
    emailVerified: true,
    image: null,
    role: 'user',
    banned: false,
    banReason: null,
    banExpires: null,
    twoFactorEnabled: false,
    createdAt: new Date('2026-08-25T10:00:00.000Z'),
    updatedAt: new Date('2026-08-25T10:00:00.000Z'),
  };
}

describe('UsersAdminService', () => {
  let service: UsersAdminService;
  let returned: UserRecord[];
  const set = vi.fn<(patch: unknown) => void>();
  const refresh = vi.fn<AuthSessionsService['refresh']>(() => Promise.resolve());
  const revoke = vi.fn<AuthSessionsService['revoke']>(() => Promise.resolve());

  beforeEach(async () => {
    returned = TARGET_IDS.map((id) => recordFor(id));
    set.mockClear();
    refresh.mockClear();
    revoke.mockClear();
    const update = {
      set(patch: unknown) {
        set(patch);
        return this;
      },
      where() {
        return this;
      },
      returning: () => Promise.resolve(returned),
    };
    const moduleRef = await Test.createTestingModule({
      providers: [
        UsersAdminService,
        { provide: getDrizzleToken(), useValue: { update: () => update } },
        { provide: AuthSessionsService, useValue: { refresh, revoke } },
      ],
    }).compile();

    service = moduleRef.get(UsersAdminService);
  });

  it('sets the role and refreshes each changed user’s sessions', async () => {
    await expect(
      service.setRole(ACTOR_ID, { userIds: TARGET_IDS, role: 'admin' }),
    ).resolves.toEqual({ updated: 2 });
    expect(set).toHaveBeenCalledWith({ role: 'admin' });
    expect(refresh).toHaveBeenCalledTimes(2);
  });

  it('counts only the users that exist', async () => {
    returned = [recordFor(TARGET_IDS[0] ?? '')];

    await expect(service.unban({ userIds: TARGET_IDS })).resolves.toEqual({ updated: 1 });
  });

  it('bans and ends the sessions of each banned user', async () => {
    await expect(service.ban(ACTOR_ID, { userIds: TARGET_IDS })).resolves.toEqual({ updated: 2 });
    expect(set).toHaveBeenCalledWith({ banned: true, banReason: null, banExpires: null });
    expect(revoke.mock.calls).toEqual(TARGET_IDS.map((id) => [id]));
  });

  it('refuses to ban yourself or drop your own admin role, before writing anything', async () => {
    await expect(service.ban(ACTOR_ID, { userIds: [ACTOR_ID] })).rejects.toBeInstanceOf(
      BadRequestException,
    );
    await expect(
      service.setRole(ACTOR_ID, { userIds: [...TARGET_IDS, ACTOR_ID], role: 'user' }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(set).not.toHaveBeenCalled();
    expect(revoke).not.toHaveBeenCalled();
  });

  it('lets an admin keep the admin role while promoting others', async () => {
    returned = [...returned, recordFor(ACTOR_ID)];

    await expect(
      service.setRole(ACTOR_ID, { userIds: [...TARGET_IDS, ACTOR_ID], role: 'admin' }),
    ).resolves.toEqual({ updated: 3 });
  });
});

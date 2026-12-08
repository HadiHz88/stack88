import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import type { SessionUser } from '../../core/auth/auth.types.js';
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

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({ providers: [UsersService] }).compile();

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

  it('rejects a session user the shared contract cannot describe', () => {
    const invalid: SessionUser = { ...sessionUser, id: 'user_1' };

    expect(() => service.toResponse(invalid)).toThrow(/UUID/i);
  });
});

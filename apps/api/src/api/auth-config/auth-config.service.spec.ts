import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { authConfigSchema } from '@stack88/schemas';

import { betterAuthConfig } from '../../config/configs/better-auth.config.js';
import { AuthConfigService } from './auth-config.service.js';

describe('AuthConfigService', () => {
  let service: AuthConfigService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthConfigService,
        {
          provide: betterAuthConfig.KEY,
          useValue: {
            methods: ['magic-link', 'passkey'],
            emailVerification: 'off',
            secret: 'never-sent-to-clients-never-sent-to-clients',
          },
        },
      ],
    }).compile();

    service = moduleRef.get(AuthConfigService);
  });

  it('exposes the methods and verification mode, and nothing else', () => {
    const current = service.current();

    expect(current).toEqual({ methods: ['magic-link', 'passkey'], emailVerification: 'off' });
    expect(authConfigSchema.parse(current)).toEqual(current);
  });
});

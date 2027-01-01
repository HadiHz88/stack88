import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { authConfigSchema } from '@project-manager/schemas';

import { authMethodsConfig } from '../../config/configs/auth-methods.config.js';
import { AuthConfigService } from './auth-config.service.js';

describe('AuthConfigService', () => {
  let service: AuthConfigService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthConfigService,
        {
          provide: authMethodsConfig.KEY,
          useValue: {
            methods: ['magic-link', 'passkey'],
            socialProviders: ['github'],
            emailVerification: 'off',
          },
        },
      ],
    }).compile();

    service = moduleRef.get(AuthConfigService);
  });

  it('exposes the methods, social providers and verification mode', () => {
    const current = service.current();

    expect(current).toEqual({
      methods: ['magic-link', 'passkey'],
      socialProviders: ['github'],
      emailVerification: 'off',
    });
    expect(authConfigSchema.parse(current)).toEqual(current);
  });
});

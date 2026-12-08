import { describe, expect, it, vi } from 'vitest';

import { authConfigSchema } from '@stack88/schemas';

import type { BetterAuthConfig } from '../../config/configs/better-auth.config.js';
import { AuthConfigService } from './auth-config.service.js';

// The real slice parses process.env on import, and tests run without a .env.
vi.mock('../../config/configs/better-auth.config.js', () => ({
  betterAuthConfig: { KEY: 'CONFIGURATION(betterAuth)' },
}));

const config = {
  methods: Object.freeze(['magic-link', 'passkey'] as const),
  emailVerification: 'off',
  secret: 'never-sent-to-clients-never-sent-to-clients',
} as unknown as BetterAuthConfig;

describe('AuthConfigService', () => {
  it('exposes the methods and verification mode, and nothing else', () => {
    const current = new AuthConfigService(config).current();

    expect(current).toEqual({ methods: ['magic-link', 'passkey'], emailVerification: 'off' });
    expect(authConfigSchema.parse(current)).toEqual(current);
  });
});

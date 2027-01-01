import type { UserSession } from '@thallesp/nestjs-better-auth';
import { describe, expectTypeOf, it } from 'vitest';

import type { Auth, AuthSession } from './auth.types.js';

describe('AuthSession', () => {
  it('is satisfied by the session better-auth resolves', () => {
    expectTypeOf<UserSession<Auth>>().toExtend<AuthSession>();
  });
});

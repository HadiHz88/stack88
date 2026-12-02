import type { UserSession } from '@thallesp/nestjs-better-auth';

import type { createAuth } from '../../lib/better-auth/better-auth.factory.js';

export type Auth = ReturnType<typeof createAuth>;

export type AuthSession = UserSession<Auth>;

export type SessionUser = AuthSession['user'];

export type AuthOpenApiFragment = {
  paths: Record<string, unknown>;
  schemas: Record<string, unknown>;
  sessionCookieName: string;
};

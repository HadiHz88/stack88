import type { UserSession } from '@thallesp/nestjs-better-auth';

import type { Auth } from '../../lib/better-auth/better-auth.factory.js';

export type AuthSession = UserSession<Auth>;

export type SessionUser = AuthSession['user'];

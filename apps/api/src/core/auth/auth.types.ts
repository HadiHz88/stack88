import type { Request } from 'express';

import type { Auth } from '../../lib/better-auth/better-auth.factory.js';

export type AuthSession = NonNullable<Awaited<ReturnType<Auth['api']['getSession']>>>;

export type SessionUser = AuthSession['user'];

export type RequestWithSession = Request & { session?: AuthSession };

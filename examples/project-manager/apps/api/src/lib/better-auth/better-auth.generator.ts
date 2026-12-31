import { AUTH_METHODS } from '@project-manager/schemas';

import type { DrizzleDb } from '../../database/database.types.js';
import { createAuth } from './better-auth.factory.js';

// Built without a database for `pnpm auth:generate`, which reads only the
// option shape. Never import this from the app.
export const auth = createAuth({
  db: undefined as unknown as DrizzleDb,
  describeRoutes: false,
  secret: 'better-auth-cli-placeholder-secret-not-used-at-runtime',
  baseURL: 'http://localhost:3000',
  trustedOrigins: [],
  methods: AUTH_METHODS,
  emailVerification: 'optional',
  socialProviders: {},
  passkey: { rpID: 'localhost', origins: [] },
});

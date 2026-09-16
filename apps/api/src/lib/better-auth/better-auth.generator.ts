import type { CacheService } from '../../core/cache/cache.service.js';
import type { DrizzleDb } from '../../database/drizzle.factory.js';
import { createAuth } from './better-auth.factory.js';

// Built without a database for `pnpm auth:generate`, which reads only the
// option shape. Never import this from the app.
export const auth = createAuth({
  db: undefined as unknown as DrizzleDb,
  cache: undefined as unknown as CacheService,
  describeRoutes: false,
  secret: 'better-auth-cli-placeholder-secret-not-used-at-runtime',
  baseURL: 'http://localhost:3000',
  trustedOrigins: [],
});

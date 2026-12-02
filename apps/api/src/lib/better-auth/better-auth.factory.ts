import { betterAuth } from 'better-auth';

import { buildBetterAuthOptions } from './better-auth.options.js';
import type { BetterAuthFactoryOptions } from './better-auth.types.js';

export function createAuth(options: BetterAuthFactoryOptions) {
  return betterAuth(buildBetterAuthOptions(options));
}

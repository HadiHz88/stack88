import type { z } from 'zod';

import type {
  authConfigSchema,
  authMethodSchema,
  emailVerificationModeSchema,
} from './auth-config.schema.js';

export type AuthMethod = z.infer<typeof authMethodSchema>;
export type EmailVerificationMode = z.infer<typeof emailVerificationModeSchema>;
export type AuthConfig = z.infer<typeof authConfigSchema>;

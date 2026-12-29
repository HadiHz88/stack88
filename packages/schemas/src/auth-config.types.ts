import type { z } from 'zod';

import type {
  authConfigSchema,
  authMethodSchema,
  emailVerificationModeSchema,
  socialProviderSchema,
} from './auth-config.schema.js';

export type AuthMethod = z.infer<typeof authMethodSchema>;
export type SocialProvider = z.infer<typeof socialProviderSchema>;
export type EmailVerificationMode = z.infer<typeof emailVerificationModeSchema>;
export type AuthConfig = z.infer<typeof authConfigSchema>;

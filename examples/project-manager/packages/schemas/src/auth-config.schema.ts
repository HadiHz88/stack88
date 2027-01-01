import { z } from 'zod';

import {
  AUTH_METHODS,
  EMAIL_VERIFICATION_MODES,
  SOCIAL_PROVIDERS,
} from './auth-config.constants.js';

export const authMethodSchema = z.enum(AUTH_METHODS);

export const socialProviderSchema = z.enum(SOCIAL_PROVIDERS);

export const emailVerificationModeSchema = z.enum(EMAIL_VERIFICATION_MODES);

export const authConfigSchema = z.object({
  methods: z.array(authMethodSchema),
  socialProviders: z.array(socialProviderSchema),
  emailVerification: emailVerificationModeSchema,
});

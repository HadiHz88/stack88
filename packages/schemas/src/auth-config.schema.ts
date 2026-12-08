import { z } from 'zod';

import { AUTH_METHODS, EMAIL_VERIFICATION_MODES } from './auth-config.constants.js';

export const authMethodSchema = z.enum(AUTH_METHODS);

export const emailVerificationModeSchema = z.enum(EMAIL_VERIFICATION_MODES);

export const authConfigSchema = z.object({
  methods: z.array(authMethodSchema),
  emailVerification: emailVerificationModeSchema,
});

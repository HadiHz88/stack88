import { z } from 'zod';

import { AUTH_METHODS, DEFAULT_AUTH_METHODS, type AuthMethod } from '@project-manager/schemas';

export const authMethodsSchema = z
  .string()
  .optional()
  .transform((value) => {
    const entries = (value ?? '')
      .split(',')
      .map((entry) => entry.trim())
      .filter((entry) => entry.length > 0);

    return entries.length > 0 ? entries : [...DEFAULT_AUTH_METHODS];
  })
  .pipe(z.array(z.enum(AUTH_METHODS, { error: `AUTH_METHODS accepts ${AUTH_METHODS.join(', ')}` })))
  .transform((methods): AuthMethod[] => [...new Set(methods)]);

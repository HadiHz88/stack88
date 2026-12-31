import { z } from 'zod';

import { authEnvIssues } from './auth-env.utils.js';
import { envSchema, type Env } from './env.schema.js';

const checkedEnvSchema = envSchema.superRefine((value, ctx) => {
  for (const { path, message } of authEnvIssues(value)) {
    ctx.addIssue({ code: 'custom', message, path: [path] });
  }
});

export function parseEnv(source: Record<string, unknown>): Env {
  const result = checkedEnvSchema.safeParse(source);

  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }

  Object.freeze(result.data.TRUSTED_ORIGINS);
  Object.freeze(result.data.TRUSTED_PROXIES);
  Object.freeze(result.data.AUTH_METHODS);

  return Object.freeze(result.data);
}

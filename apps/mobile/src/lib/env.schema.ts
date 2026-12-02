import { z } from 'zod';

import { DEFAULT_API_ORIGIN } from './env.constants';

const mobileEnvSchema = z.object({
  EXPO_PUBLIC_API_URL: z
    .url({ error: 'EXPO_PUBLIC_API_URL must be a valid http(s) URL' })
    .default(DEFAULT_API_ORIGIN)
    .transform((raw) => new URL(raw).origin),
});

export function parseMobileEnv(source: Record<string, unknown>) {
  const rawUrl = source['EXPO_PUBLIC_API_URL'];
  const normalizedUrl = typeof rawUrl === 'string' ? rawUrl.trim() || undefined : undefined;
  const result = mobileEnvSchema.safeParse({
    EXPO_PUBLIC_API_URL: normalizedUrl,
  });

  if (!result.success) {
    throw new Error(`Invalid mobile environment variables:\n${z.prettifyError(result.error)}`);
  }

  return Object.freeze(result.data);
}

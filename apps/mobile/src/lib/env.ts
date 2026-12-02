import { z } from 'zod';

const DEFAULT_API_ORIGIN = 'http://localhost:3000';

const mobileEnvSchema = z.object({
  EXPO_PUBLIC_API_URL: z
    .url({ error: 'EXPO_PUBLIC_API_URL must be a valid http(s) URL' })
    .default(DEFAULT_API_ORIGIN)
    .transform((raw) => new URL(raw).origin),
});

export function parseMobileEnv(source: Record<string, string | undefined>) {
  const result = mobileEnvSchema.safeParse({
    EXPO_PUBLIC_API_URL: source.EXPO_PUBLIC_API_URL?.trim() || undefined,
  });

  if (!result.success) {
    throw new Error(`Invalid mobile environment variables:\n${z.prettifyError(result.error)}`);
  }

  return Object.freeze(result.data);
}

export const env = parseMobileEnv({
  EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL,
});

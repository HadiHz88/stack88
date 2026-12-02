import { z } from 'zod';

const envSchema = z.object({
  // Paths are concatenated onto this, so a trailing slash yields `//users/me`.
  VITE_API_URL: z.url().transform((value) => new URL(value).origin),
});

const parsed = envSchema.safeParse(import.meta.env);

if (!parsed.success) {
  throw new Error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`);
}

export const env = Object.freeze({
  ...parsed.data,
  isDev: Boolean(import.meta.env.DEV),
});

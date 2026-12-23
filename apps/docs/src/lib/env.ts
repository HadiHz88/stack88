import { z } from 'astro/zod';

const envSchema = z.object({
  NPM_CREATE_AVAILABLE: z.stringbool().default(false),
});

export const env = envSchema.parse(process.env);

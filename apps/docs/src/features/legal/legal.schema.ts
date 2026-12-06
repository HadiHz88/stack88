import { z } from 'astro/zod';

export const legalSchema = z.object({
  title: z.string(),
  description: z.string(),
  updatedAt: z.coerce.date(),
});

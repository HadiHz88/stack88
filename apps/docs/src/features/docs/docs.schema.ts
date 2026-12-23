import { reference } from 'astro:content';
import { z } from 'astro/zod';

import { DOCS_SECTIONS } from './docs.constants';

export const docsSchema = z.object({
  title: z.string(),
  description: z.string(),
  section: z.enum(DOCS_SECTIONS),
  order: z.number().int().positive(),
  lesson: reference('lessons').optional(),
  examples: z.boolean().default(false),
});

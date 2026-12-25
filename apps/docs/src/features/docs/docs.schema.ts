import { reference } from 'astro:content';
import { z } from 'astro/zod';

import { DOCS_SECTIONS, UI_SECTIONS } from './docs.constants';

const pageSchema = z.object({
  title: z.string(),
  description: z.string(),
  order: z.number().int().positive(),
  lesson: reference('lessons').optional(),
});

export const docsSchema = pageSchema.extend({ section: z.enum(DOCS_SECTIONS) });

export const uiSchema = pageSchema.extend({
  section: z.enum(UI_SECTIONS),
  component: z
    .object({
      // Under packages/ui/src/components.
      folder: z.string(),
      // The page's name on base-ui.com, for a component built on Base UI.
      baseUi: z.string().optional(),
      // Another library's page, for a component built on that instead.
      library: z.object({ name: z.string(), url: z.url() }).optional(),
      // The exported types to print, in order.
      types: z.array(z.string()).min(1),
    })
    .optional(),
});

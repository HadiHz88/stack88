import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';

import { changelogLoader } from '~/features/changelog/changelog.loader';
import { legalSchema } from '~/features/legal/legal.schema';

const legal = defineCollection({
  loader: glob({ base: './src/content/legal', pattern: '**/*.md' }),
  schema: legalSchema,
});

const changelog = defineCollection({ loader: changelogLoader });

export const collections = { legal, changelog };

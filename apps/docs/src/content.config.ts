import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';

import { changelogLoader } from '~/features/changelog/changelog.loader';
import { docsSchema, uiSchema } from '~/features/docs/docs.schema';
import { lessonSchema } from '~/features/docs/lesson.schema';
import { legalSchema } from '~/features/legal/legal.schema';

const legal = defineCollection({
  loader: glob({ base: './src/content/legal', pattern: '**/*.md' }),
  schema: legalSchema,
});

const docs = defineCollection({
  loader: glob({ base: './src/content/docs', pattern: '**/*.md' }),
  schema: docsSchema,
});

const ui = defineCollection({
  loader: glob({ base: './src/content/ui', pattern: '*.md' }),
  schema: uiSchema,
});

const lessons = defineCollection({
  loader: glob({ base: './src/content/lessons', pattern: '*.yaml' }),
  schema: lessonSchema,
});

const changelog = defineCollection({ loader: changelogLoader });

export const collections = { legal, docs, ui, lessons, changelog };

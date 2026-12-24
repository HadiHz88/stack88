import type { DocsPageMeta } from './docs.types';
import type { Lesson } from './lesson.types';

export type DocsIndexPage = DocsPageMeta & { description: string };

export type DocsTextPage = DocsIndexPage & {
  body: string;
  lesson?: Lesson;
  // Markdown for what the page renders below its text.
  extra?: string;
};

export type DocsTextSite = {
  name: string;
  summary: string;
};

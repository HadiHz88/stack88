import type { DOCS_SECTIONS } from './docs.constants';

type DocsSection = (typeof DOCS_SECTIONS)[number];

export type DocsPageMeta = {
  id: string;
  title: string;
  section: DocsSection;
  order: number;
};

export type DocsGroup<Page extends DocsPageMeta> = {
  section: DocsSection;
  pages: Page[];
};

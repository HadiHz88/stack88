import { DOCS_INDEX_ID, DOCS_SECTIONS } from './docs.constants';
import type { DocsGroup, DocsPageMeta } from './docs.types';

export function docsSlug(id: string): string | undefined {
  return id === DOCS_INDEX_ID ? undefined : id;
}

export function docsPath(id: string): string {
  const slug = docsSlug(id);
  return slug === undefined ? '/docs/' : `/docs/${slug}/`;
}

export function sortDocs<Page extends DocsPageMeta>(pages: readonly Page[]): Page[] {
  return pages.toSorted(
    (a, b) =>
      DOCS_SECTIONS.indexOf(a.section) - DOCS_SECTIONS.indexOf(b.section) || a.order - b.order,
  );
}

export function groupDocs<Page extends DocsPageMeta>(pages: readonly Page[]): DocsGroup<Page>[] {
  const sorted = sortDocs(pages);
  return DOCS_SECTIONS.map((section) => ({
    section,
    pages: sorted.filter((page) => page.section === section),
  })).filter((group) => group.pages.length > 0);
}

export function neighbours<Page extends DocsPageMeta>(
  pages: readonly Page[],
  id: string,
): { previous?: Page; next?: Page } {
  const sorted = sortDocs(pages);
  const index = sorted.findIndex((page) => page.id === id);
  return { previous: sorted[index - 1], next: index === -1 ? undefined : sorted[index + 1] };
}

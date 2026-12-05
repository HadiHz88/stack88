import { getCollection } from 'astro:content';

import { sortDocs } from './docs.utils';

export async function getDocs() {
  const entries = await getCollection('docs');
  return sortDocs(entries.map((entry) => ({ id: entry.id, ...entry.data, entry })));
}

export type DocsPage = Awaited<ReturnType<typeof getDocs>>[number];

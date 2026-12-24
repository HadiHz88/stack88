import { getCollection } from 'astro:content';

import { UI_ID_PREFIX } from './docs.constants';
import { sortDocs } from './docs.utils';

export async function getDocs() {
  const entries = await getCollection('docs');
  return sortDocs(entries.map((entry) => ({ id: entry.id, ...entry.data, entry })));
}

export async function getUiPages() {
  const entries = await getCollection('ui');
  return sortDocs(
    entries.map((entry) => ({ id: `${UI_ID_PREFIX}${entry.id}`, ...entry.data, entry })),
  );
}

export type UiPage = Awaited<ReturnType<typeof getUiPages>>[number];

export type DocsPage = Awaited<ReturnType<typeof getDocs>>[number] | UiPage;

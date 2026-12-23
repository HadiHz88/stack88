import type { MarkdownHeading } from 'astro';

import { readPagination, readSorting, type TableSearch } from '@stack88/table';

import { MEMBERS, MEMBERS_DEFAULT_SORT, UI_EXAMPLES } from './ui-examples.constants';
import type { Member } from './ui-examples.types';

export function uiExampleHeadings(): MarkdownHeading[] {
  return Object.entries(UI_EXAMPLES).map(([slug, { title }]) => ({ depth: 2, slug, text: title }));
}

// Stands in for the API: answers a table's search the way a server would, one page at a time.
export function queryMembers(search: TableSearch): { rows: Member[]; total: number } {
  const { pageIndex, pageSize } = readPagination(search);
  const [sort] = readSorting(search.sort ?? MEMBERS_DEFAULT_SORT);
  const field = sort?.id === 'role' || sort?.id === 'joined' ? sort.id : 'name';
  const direction = sort?.desc === true ? -1 : 1;
  const query = search.q?.toLowerCase() ?? '';
  const rows = MEMBERS.filter((member) => member.name.toLowerCase().includes(query)).toSorted(
    (left, right) => left[field].localeCompare(right[field]) * direction,
  );

  return { rows: rows.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize), total: rows.length };
}

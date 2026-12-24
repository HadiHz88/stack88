import type { MarkdownHeading } from 'astro';

import { readPagination, readSorting, type TableSearch } from '@stack88/table';

import {
  MEMBERS,
  MEMBERS_DEFAULT_SORT,
  UI_EXAMPLES,
  UI_FILE_ROLES,
  UI_SOURCE_URL,
} from './ui-examples.constants';
import type { Member, UiComponentFile, UiExampleId, UiExampleMeta } from './ui-examples.types';

export function isLeadExample(id: UiExampleId): boolean {
  const example: UiExampleMeta = UI_EXAMPLES[id];
  return example.isLead === true;
}

export function pageExampleIds(pageId: string): UiExampleId[] {
  const ids = Object.keys(UI_EXAMPLES) as UiExampleId[];
  return ids.filter((id) => UI_EXAMPLES[id].page === pageId);
}

export function uiPageHeadings(pageId: string, hasComponent: boolean): MarkdownHeading[] {
  const examples = pageExampleIds(pageId)
    .filter((id) => !isLeadExample(id))
    .map((id) => ({ depth: 2, slug: id, text: UI_EXAMPLES[id].title }));
  const component = [
    { depth: 2, slug: 'props', text: 'Props' },
    { depth: 2, slug: 'change-it', text: 'Change it' },
  ];
  return hasComponent ? [...examples, ...component] : examples;
}

export function listComponentFiles(paths: readonly string[], folder: string): UiComponentFile[] {
  const names = paths
    .filter((path) => path.includes(`/${folder}/`))
    .map((path) => path.slice(path.lastIndexOf('/') + 1));
  return UI_FILE_ROLES.flatMap(({ ending, role }) =>
    names
      .filter((name) => name.endsWith(ending))
      .map((name) => ({ name, role, url: `${UI_SOURCE_URL}${folder}/${name}` })),
  );
}

// Reads Prettier's output, where a top-level declaration ends at the first `;` outside braces.
export function extractType(source: string, name: string): string | undefined {
  const start = source.search(new RegExp(`^export type ${name}\\b`, 'm'));
  if (start === -1) {
    return undefined;
  }
  let depth = 0;
  for (let index = start; index < source.length; index += 1) {
    const character = source[index];
    if (character === '{') {
      depth += 1;
    } else if (character === '}') {
      depth -= 1;
    } else if (character === ';' && depth === 0) {
      return source.slice(start, index + 1);
    }
  }
  return undefined;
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

import { readPagination, readSorting } from '@project-manager/table';

import {
  CATALOG_MEMBER_ROLES,
  CATALOG_MEMBERS,
  CATALOG_MEMBERS_DEFAULT_SORT,
} from '$/features/ui-catalog/model/ui-catalog.constants';
import type {
  CatalogMember,
  CatalogMemberRole,
  CatalogMembersSearch,
} from '$/features/ui-catalog/model/ui-catalog.types';

const MEMBERS: readonly CatalogMember[] = CATALOG_MEMBERS.map((member, index) => ({
  ...member,
  id: String(index + 1),
  email: `${member.name.toLowerCase().replaceAll(' ', '.')}@example.com`,
}));

function matches(member: CatalogMember, search: CatalogMembersSearch): boolean {
  const query = search.q?.toLowerCase() ?? '';
  const matchesQuery = member.name.toLowerCase().includes(query) || member.email.includes(query);

  return matchesQuery && (search.role === undefined || member.role === search.role);
}

// Stands in for the API on the design page: filters, sorts and pages the sample members the way
// a server would answer the same search.
export function queryCatalogMembers(search: CatalogMembersSearch) {
  const { pageIndex, pageSize } = readPagination(search);
  const [sort] = readSorting(search.sort ?? CATALOG_MEMBERS_DEFAULT_SORT);
  const field = sort?.id === 'role' || sort?.id === 'joined' ? sort.id : 'name';
  const direction = sort?.desc === true ? -1 : 1;
  const rows = MEMBERS.filter((member) => matches(member, search)).toSorted(
    (left, right) => left[field].localeCompare(right[field]) * direction,
  );

  return {
    rows: rows.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize),
    total: rows.length,
  };
}

export function parseCatalogRole(value: string): CatalogMemberRole | undefined {
  return CATALOG_MEMBER_ROLES.find((role) => role === value);
}

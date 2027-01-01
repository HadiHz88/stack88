import type { TableSearch } from '@project-manager/table';

import type { CATALOG_SECTIONS } from '$/features/ui-catalog/model/ui-catalog-sections.constants';
import type { CATALOG_MEMBER_ROLES } from '$/features/ui-catalog/model/ui-catalog.constants';

export type CatalogSectionId = (typeof CATALOG_SECTIONS)[number]['id'];

export type CatalogMemberRole = (typeof CATALOG_MEMBER_ROLES)[number];

export type CatalogMember = {
  id: string;
  name: string;
  email: string;
  role: CatalogMemberRole;
  joined: string;
};

export type CatalogMembersSearch = TableSearch & { role?: CatalogMemberRole };

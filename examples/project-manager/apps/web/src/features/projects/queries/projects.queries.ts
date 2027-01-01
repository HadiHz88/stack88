import { keepPreviousData, queryOptions } from '@tanstack/react-query';

import { getProject, listProjects } from '$/features/projects/api/projects.api';
import { PROJECTS_QUERY_KEYS } from '$/features/projects/model/projects.constants';

export function projectsQueryOptions(page: number) {
  return queryOptions({
    queryKey: [...PROJECTS_QUERY_KEYS.LIST, page],
    queryFn: ({ signal }) => listProjects(page, signal),
    placeholderData: keepPreviousData,
  });
}

export function projectQueryOptions(id: string) {
  return queryOptions({
    queryKey: [...PROJECTS_QUERY_KEYS.DETAIL, id],
    queryFn: ({ signal }) => getProject(id, signal),
  });
}

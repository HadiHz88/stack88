import { useQuery } from '@tanstack/react-query';

import { projectsQueryOptions } from '$/features/projects/queries/projects.queries';

export function useProjects(page: number) {
  const { data, isPending } = useQuery(projectsQueryOptions(page));

  return { projects: data, isPending };
}

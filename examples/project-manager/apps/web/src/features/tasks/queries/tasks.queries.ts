import { queryOptions } from '@tanstack/react-query';

import { listTasks } from '$/features/tasks/api/tasks.api';
import { TASKS_QUERY_KEYS } from '$/features/tasks/model/tasks.constants';

export function tasksQueryOptions(projectId: string) {
  return queryOptions({
    queryKey: [...TASKS_QUERY_KEYS.LIST, projectId],
    queryFn: ({ signal }) => listTasks(projectId, signal),
  });
}

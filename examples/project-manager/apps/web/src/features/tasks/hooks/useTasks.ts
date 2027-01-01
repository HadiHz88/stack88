import { useQuery } from '@tanstack/react-query';

import { tasksQueryOptions } from '$/features/tasks/queries/tasks.queries';

export function useTasks(projectId: string) {
  const { data: tasks, isPending } = useQuery(tasksQueryOptions(projectId));

  return {
    tasks,
    isPending,
    doneCount: tasks?.filter((task) => task.status === 'done').length ?? 0,
  };
}

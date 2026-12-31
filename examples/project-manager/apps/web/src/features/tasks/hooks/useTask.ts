import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import type { Task, TaskStatus } from '@project-manager/schemas';
import { toast } from '@project-manager/ui';

import { deleteTask, updateTaskStatus } from '$/features/tasks/api/tasks.api';
import { TASKS_QUERY_KEYS } from '$/features/tasks/model/tasks.constants';
import { apiErrorMessage } from '$/shared/utils/error.utils';

export function useTask(task: Task) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const refreshList = () => queryClient.invalidateQueries({ queryKey: TASKS_QUERY_KEYS.LIST });
  const showError = (error: Error) => toast.error(apiErrorMessage(error, t('errors.unexpected')));

  const update = useMutation({
    mutationFn: (status: TaskStatus) => updateTaskStatus(task.id, status),
    onSuccess: refreshList,
    onError: showError,
  });
  const remove = useMutation({
    mutationFn: () => deleteTask(task.id),
    onSuccess: refreshList,
    onError: showError,
  });

  return {
    // The new status shows at once, and falls back to the saved one if the request fails.
    status: update.isPending ? update.variables : task.status,
    setStatus: update.mutate,
    deleteTask: () => remove.mutate(),
    isDeleting: remove.isPending,
  };
}

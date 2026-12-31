import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { createTaskSchema, type CreateTaskInput } from '@project-manager/schemas';
import { toast } from '@project-manager/ui';

import { createTask } from '$/features/tasks/api/tasks.api';
import { TASKS_QUERY_KEYS } from '$/features/tasks/model/tasks.constants';
import { useFieldErrors } from '$/shared/hooks/useFieldErrors';
import { apiErrorMessage } from '$/shared/utils/error.utils';

export function useCreateTask(projectId: string) {
  const { t } = useTranslation('tasks');
  const queryClient = useQueryClient();
  const form = useForm<CreateTaskInput>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: { title: '' },
  });
  // The input stops at the longest title, so a blank one is the only mistake left to explain.
  const fieldError = useFieldErrors(form, (message) =>
    message === undefined ? undefined : t('titleRequired'),
  );

  const { mutate, isPending } = useMutation({
    mutationFn: (input: CreateTaskInput) => createTask(projectId, input),
    onSuccess: async () => {
      // The React Compiler does not call `register` again, so the reset keeps the registered input.
      form.reset(undefined, { keepFieldsRef: true });
      await queryClient.invalidateQueries({ queryKey: TASKS_QUERY_KEYS.LIST });
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, t('errors.unexpected', { ns: 'common' }))),
  });

  return {
    register: form.register,
    onSubmit: form.handleSubmit((input) => mutate(input)),
    titleError: fieldError('title'),
    isPending,
  };
}

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { createProjectSchema, type CreateProjectInput } from '@project-manager/schemas';
import { toast } from '@project-manager/ui';

import { createProject } from '$/features/projects/api/projects.api';
import { PROJECTS_QUERY_KEYS } from '$/features/projects/model/projects.constants';
import { useFieldErrors } from '$/shared/hooks/useFieldErrors';
import { apiErrorMessage } from '$/shared/utils/error.utils';

export function useCreateProject() {
  const { t } = useTranslation('projects');
  const queryClient = useQueryClient();
  const form = useForm<CreateProjectInput>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: { name: '' },
  });
  // The input stops at the longest name, so a blank one is the only mistake left to explain.
  const fieldError = useFieldErrors(form, (message) =>
    message === undefined ? undefined : t('nameRequired'),
  );

  const { mutate, isPending } = useMutation({
    mutationFn: createProject,
    onSuccess: async () => {
      // The React Compiler does not call `register` again, so the reset keeps the registered input.
      form.reset(undefined, { keepFieldsRef: true });
      await queryClient.invalidateQueries({ queryKey: PROJECTS_QUERY_KEYS.LIST });
      toast.success(t('created'));
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, t('errors.unexpected', { ns: 'common' }))),
  });

  return {
    register: form.register,
    onSubmit: form.handleSubmit((input) => mutate(input)),
    nameError: fieldError('name'),
    isPending,
  };
}

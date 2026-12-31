import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toast } from '@project-manager/ui';

import { deleteProject } from '$/features/projects/api/projects.api';
import { PROJECTS_QUERY_KEYS } from '$/features/projects/model/projects.constants';
import { apiErrorMessage } from '$/shared/utils/error.utils';

export function useDeleteProject(id: string) {
  const { t } = useTranslation('projects');
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [isConfirming, setIsConfirming] = useState(false);

  const { mutate, isPending } = useMutation({
    mutationFn: () => deleteProject(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: PROJECTS_QUERY_KEYS.LIST });
      await navigate({ to: '/projects', replace: true });
      toast.success(t('deleted'));
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, t('errors.unexpected', { ns: 'common' }))),
  });

  return { deleteProject: () => mutate(), isPending, isConfirming, setIsConfirming };
}

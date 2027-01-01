import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import type { IdentityRequirement } from '@project-manager/schemas';
import { toast } from '@project-manager/ui';

import { deleteMe } from '$/features/users/api/users.api';
import { useIdentityErrorMessage } from '$/features/users/hooks/useIdentityErrorMessage';
import { createIdentityFormSchema } from '$/features/users/model/identity-form.factory';
import { IDENTITY_FORM_DEFAULTS } from '$/features/users/model/identity.constants';
import type { IdentityFormValues } from '$/features/users/model/identity.types';
import { identityErrorField, toIdentityProof } from '$/features/users/utils/identity.utils';
import { clearDesktopAuthToken } from '$/lib/desktop-auth.utils';

export function useDeleteAccount(requirement: IdentityRequirement) {
  const { t } = useTranslation('users');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const form = useForm<IdentityFormValues>({
    resolver: zodResolver(createIdentityFormSchema(requirement)),
    defaultValues: IDENTITY_FORM_DEFAULTS,
  });

  const { mutate, isPending, error } = useMutation({
    mutationFn: (values: IdentityFormValues) => deleteMe({ proof: toIdentityProof(values) }),
    onSuccess: async () => {
      clearDesktopAuthToken();
      queryClient.clear();
      toast.success(t('delete.deleted'));

      await navigate({ to: '/sign-in', replace: true });
    },
    onError: (mutationError) => {
      const field = identityErrorField(mutationError);

      if (field !== undefined && field !== 'newEmail') {
        form.setError(
          field,
          { type: 'server', message: mutationError.message },
          { shouldFocus: true },
        );
      }
    },
  });

  return {
    form,
    onSubmit: form.handleSubmit((values) => mutate(values)),
    isPending,
    errorMessage: useIdentityErrorMessage(error),
  };
}

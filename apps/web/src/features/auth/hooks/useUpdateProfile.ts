import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { toast } from '@monostack-kit/ui';

import { authClient } from '$/features/auth/api/auth-client';
import { useSession } from '$/features/auth/hooks/useSession';
import { updateProfileFormSchema } from '$/features/auth/model/auth.schema';
import type { UpdateProfileInput } from '$/features/auth/model/auth.types';
import { authErrorMessage } from '$/features/auth/utils/auth-errors.utils';
import { resolveAuthValidationKey } from '$/features/auth/utils/auth-validation.utils';

export function useUpdateProfile() {
  const { t } = useTranslation('auth');
  const session = useSession();
  const queryClient = useQueryClient();
  const form = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileFormSchema),
    defaultValues: { name: session.user.name },
  });

  const { mutate, isPending, isSuccess, error } = useMutation({
    mutationFn: async (input: UpdateProfileInput) => {
      const { error: authError } = await authClient.updateUser(input);

      if (authError) {
        throw new Error(authErrorMessage(authError));
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      toast.success(t('account.profile.saved'));
    },
  });

  const nameErrorKey = resolveAuthValidationKey(form.formState.errors.name?.message);

  return {
    email: session.user.email,
    register: form.register,
    onSubmit: form.handleSubmit((data) => mutate(data)),
    fieldErrors: {
      name: nameErrorKey ? t(nameErrorKey) : undefined,
    },
    isPending,
    isSuccess,
    errorMessage: error === null ? null : authErrorMessage(error),
  };
}

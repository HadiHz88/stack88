import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { toast } from '@monostack-kit/ui';

import { authClient } from '$/features/auth/api/auth-client';
import { useFieldErrors } from '$/features/auth/hooks/useFieldErrors';
import { useSession } from '$/features/auth/hooks/useSession';
import { AuthRequestError } from '$/features/auth/model/auth-request.error';
import { updateProfileFormSchema } from '$/features/auth/model/auth.schema';
import type { UpdateProfileInput } from '$/features/auth/model/auth.types';
import { authErrorMessage } from '$/features/auth/utils/auth-errors.utils';
import { useLocale } from '$/shared/hooks/useLocale';

export function useUpdateProfile() {
  const locale = useLocale();
  const { t } = useTranslation('auth');
  const session = useSession();
  const queryClient = useQueryClient();
  const form = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileFormSchema),
    defaultValues: { name: session.user.name },
  });

  const { mutate, isPending, error } = useMutation({
    mutationFn: async (input: UpdateProfileInput) => {
      const { error: authError } = await authClient.updateUser(input);

      if (authError) {
        throw new AuthRequestError(authError);
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      toast.success(t('account.profile.saved'));
    },
  });

  const fieldError = useFieldErrors(form);

  return {
    email: session.user.email,
    register: form.register,
    onSubmit: form.handleSubmit((data) => mutate(data)),
    fieldErrors: {
      name: fieldError('name'),
    },
    isPending,
    errorMessage: error === null ? null : authErrorMessage(error, locale),
  };
}

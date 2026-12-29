import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';

import { authClient } from '$/features/auth/api/auth-client';
import { useAuthFieldErrors } from '$/features/auth/hooks/useAuthFieldErrors';
import { RESET_PASSWORD_PATH } from '$/features/auth/model/auth.constants';
import { forgotPasswordFormSchema } from '$/features/auth/model/auth.schema';
import { authErrorMessage, throwIfAuthError } from '$/features/auth/utils/auth-errors.utils';
import { env } from '$/lib/env';
import { webPageUrl } from '$/lib/web-url.utils';
import { useLocale } from '$/shared/hooks/useLocale';

export function useForgotPassword() {
  const locale = useLocale();
  const form = useForm({
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues: { email: '' },
  });

  const { mutate, isPending, isSuccess, error, variables } = useMutation({
    mutationFn: async (email: string) => {
      const { error: authError } = await authClient.requestPasswordReset({
        email,
        redirectTo: webPageUrl(RESET_PASSWORD_PATH, env.VITE_WEB_URL, window.location.origin),
      });

      throwIfAuthError(authError);
    },
  });

  const fieldError = useAuthFieldErrors(form);

  return {
    register: form.register,
    onSubmit: form.handleSubmit((data) => mutate(data.email)),
    fieldErrors: {
      email: fieldError('email'),
    },
    isPending,
    isSuccess,
    submittedEmail: variables ?? '',
    errorMessage: error === null ? null : authErrorMessage(error, locale),
  };
}

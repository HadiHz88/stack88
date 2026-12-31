import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';

import { authClient } from '$/features/auth/api/auth-client';
import { useAuthFieldErrors } from '$/features/auth/hooks/useAuthFieldErrors';
import { MAGIC_LINK_ERROR_PATH } from '$/features/auth/model/auth.constants';
import { emailFormSchema } from '$/features/auth/model/auth.schema';
import { authErrorMessage, throwIfAuthError } from '$/features/auth/utils/auth-errors.utils';
import { signInCallbacks } from '$/features/auth/utils/sign-in-callbacks.utils';
import { useLocale } from '$/shared/hooks/useLocale';

export function useMagicLinkSignIn(redirect: string | undefined) {
  const locale = useLocale();
  const form = useForm({
    resolver: zodResolver(emailFormSchema),
    defaultValues: { email: '' },
  });

  const { mutate, isPending, isSuccess, error, variables, reset } = useMutation({
    mutationFn: async (email: string) => {
      const { error: authError } = await authClient.signIn.magicLink({
        email,
        ...signInCallbacks(redirect, globalThis.location.origin, MAGIC_LINK_ERROR_PATH),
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
    isSent: isSuccess,
    email: variables ?? '',
    errorMessage: error === null ? null : authErrorMessage(error, locale),
    changeEmail: reset,
  };
}

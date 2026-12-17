import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';

import { useAuthFieldErrors } from '$/features/auth/hooks/useAuthFieldErrors';
import { CODE_ERROR_FIELDS } from '$/features/auth/model/auth.constants';
import { codeFormSchema } from '$/features/auth/model/auth.schema';
import {
  authErrorField,
  authErrorKey,
  authErrorMessage,
} from '$/features/auth/utils/auth-errors.utils';
import { useLocale } from '$/shared/hooks/useLocale';

type Options = {
  verify: (code: string) => Promise<void>;
  onVerified: () => Promise<void> | void;
};

export function useCodeVerification({ verify, onVerified }: Options) {
  const locale = useLocale();
  const form = useForm({
    resolver: zodResolver(codeFormSchema),
    defaultValues: { code: '' },
  });

  const { mutate, isPending, error, reset } = useMutation({
    mutationFn: verify,
    onError: (mutationError) => {
      if (authErrorField(mutationError, CODE_ERROR_FIELDS) !== undefined) {
        form.setError(
          'code',
          { type: 'server', message: authErrorKey(mutationError) },
          { shouldFocus: true },
        );
      }
    },
    onSuccess: async () => {
      form.reset();
      await onVerified();
    },
  });

  const fieldError = useAuthFieldErrors(form);

  return {
    register: form.register,
    onSubmit: form.handleSubmit((data) => mutate(data.code)),
    fieldErrors: {
      code: fieldError('code'),
    },
    isPending,
    errorMessage:
      error === null || authErrorField(error, CODE_ERROR_FIELDS) !== undefined
        ? null
        : authErrorMessage(error, locale),
    reset: () => {
      form.reset();
      reset();
    },
  };
}

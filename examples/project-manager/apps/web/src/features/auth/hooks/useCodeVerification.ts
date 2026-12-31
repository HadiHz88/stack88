import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useController, useForm } from 'react-hook-form';

import { useAuthFieldErrors } from '$/features/auth/hooks/useAuthFieldErrors';
import { CODE_ERROR_FIELDS } from '$/features/auth/model/auth.constants';
import { codeFormSchema } from '$/features/auth/model/auth.schema';
import {
  authErrorField,
  authErrorKey,
  authErrorMessage,
} from '$/features/auth/utils/auth-errors.utils';
import { useLocale } from '$/shared/hooks/useLocale';

type Options<TResult> = {
  verify: (code: string) => Promise<TResult>;
  onVerified: (result: TResult) => Promise<void> | void;
};

export function useCodeVerification<TResult>({ verify, onVerified }: Options<TResult>) {
  const locale = useLocale();
  const form = useForm({
    resolver: zodResolver(codeFormSchema),
    defaultValues: { code: '' },
  });

  const { field: codeField } = useController({ control: form.control, name: 'code' });

  const { mutate, isPending, error, reset } = useMutation({
    mutationFn: verify,
    onError: (mutationError) => {
      if (authErrorField(mutationError, CODE_ERROR_FIELDS) !== undefined) {
        // Emptied before the error is set, so the next complete code submits by itself again.
        form.setValue('code', '');
        form.setError(
          'code',
          { type: 'server', message: authErrorKey(mutationError) },
          { shouldFocus: true },
        );
      }
    },
    onSuccess: async (result) => {
      form.reset();
      await onVerified(result);
    },
  });

  const fieldError = useAuthFieldErrors(form);

  return {
    codeField,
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

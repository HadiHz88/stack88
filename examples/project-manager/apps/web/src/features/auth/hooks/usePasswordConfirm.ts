import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';

import { useAuthFieldErrors } from '$/features/auth/hooks/useAuthFieldErrors';
import { PASSWORD_CONFIRM_ERROR_FIELDS } from '$/features/auth/model/auth.constants';
import { passwordConfirmFormSchema } from '$/features/auth/model/auth.schema';
import {
  authErrorField,
  authErrorKey,
  authErrorMessage,
} from '$/features/auth/utils/auth-errors.utils';
import { useLocale } from '$/shared/hooks/useLocale';

type Options<TResult> = {
  confirm: (password: string) => Promise<TResult>;
  onConfirmed: (result: TResult) => Promise<void> | void;
};

export function usePasswordConfirm<TResult>({ confirm, onConfirmed }: Options<TResult>) {
  const locale = useLocale();
  const form = useForm({
    resolver: zodResolver(passwordConfirmFormSchema),
    defaultValues: { password: '' },
  });

  const { mutate, isPending, error, reset } = useMutation({
    mutationFn: confirm,
    onError: (mutationError) => {
      if (authErrorField(mutationError, PASSWORD_CONFIRM_ERROR_FIELDS) !== undefined) {
        form.setError(
          'password',
          { type: 'server', message: authErrorKey(mutationError) },
          { shouldFocus: true },
        );
      }
    },
    onSuccess: async (result) => {
      form.reset();
      await onConfirmed(result);
    },
  });

  const fieldError = useAuthFieldErrors(form);

  return {
    register: form.register,
    onSubmit: form.handleSubmit((data) => mutate(data.password)),
    fieldErrors: {
      password: fieldError('password'),
    },
    isPending,
    errorMessage:
      error === null || authErrorField(error, PASSWORD_CONFIRM_ERROR_FIELDS) !== undefined
        ? null
        : authErrorMessage(error, locale),
    reset: () => {
      form.reset();
      reset();
    },
  };
}

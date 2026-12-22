import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useController, useForm, useWatch } from 'react-hook-form';

import { authClient } from '$/features/auth/api/auth-client';
import { useAuthFieldErrors } from '$/features/auth/hooks/useAuthFieldErrors';
import { useCompleteSignIn } from '$/features/auth/hooks/useCompleteSignIn';
import { useResendCode } from '$/features/auth/hooks/useResendCode';
import { CODE_ERROR_FIELDS } from '$/features/auth/model/auth.constants';
import { twoFactorFormSchema } from '$/features/auth/model/auth.schema';
import type { TwoFactorInput, TwoFactorMethod } from '$/features/auth/model/auth.types';
import {
  authErrorField,
  authErrorKey,
  authErrorMessage,
  throwIfAuthError,
} from '$/features/auth/utils/auth-errors.utils';
import { useLocale } from '$/shared/hooks/useLocale';

async function verifyTwoFactor(method: TwoFactorMethod, input: TwoFactorInput): Promise<void> {
  switch (method) {
    case 'totp':
      throwIfAuthError((await authClient.twoFactor.verifyTotp(input)).error);
      return;
    case 'otp':
      throwIfAuthError((await authClient.twoFactor.verifyOtp(input)).error);
      return;
    case 'backup':
      throwIfAuthError((await authClient.twoFactor.verifyBackupCode(input)).error);
  }
}

async function sendTwoFactorCode(): Promise<void> {
  const { error } = await authClient.twoFactor.sendOtp();
  throwIfAuthError(error);
}

export function useTwoFactorChallenge(redirect: string | undefined) {
  const locale = useLocale();
  const completeSignIn = useCompleteSignIn(redirect);
  const [method, setMethod] = useState<TwoFactorMethod>('totp');
  const form = useForm<TwoFactorInput>({
    resolver: zodResolver(twoFactorFormSchema),
    defaultValues: { code: '', trustDevice: false },
  });

  const { field: codeField } = useController({ control: form.control, name: 'code' });

  const verifyMutation = useMutation({
    mutationFn: (input: TwoFactorInput) => verifyTwoFactor(method, input),
    onError: (mutationError) => {
      if (authErrorField(mutationError, CODE_ERROR_FIELDS) !== undefined) {
        if (method !== 'backup') {
          form.setValue('code', '');
        }
        form.setError(
          'code',
          { type: 'server', message: authErrorKey(mutationError) },
          { shouldFocus: true },
        );
      }
    },
    onSuccess: completeSignIn,
  });

  const { resend, isResending } = useResendCode(sendTwoFactorCode);
  const fieldError = useAuthFieldErrors(form);
  const trustDevice = useWatch({ control: form.control, name: 'trustDevice' });
  const error = verifyMutation.error;

  return {
    method,
    chooseMethod: (next: TwoFactorMethod) => {
      form.reset({ code: '', trustDevice: form.getValues('trustDevice') });
      verifyMutation.reset();
      setMethod(next);

      if (next === 'otp') {
        resend();
      }
    },
    codeField,
    trustDevice,
    setTrustDevice: (checked: boolean) => form.setValue('trustDevice', checked),
    onSubmit: form.handleSubmit((data) => verifyMutation.mutate(data)),
    fieldErrors: {
      code: fieldError('code'),
    },
    isPending: verifyMutation.isPending,
    errorMessage:
      error === null || authErrorField(error, CODE_ERROR_FIELDS) !== undefined
        ? null
        : authErrorMessage(error, locale),
    resend,
    isResending,
  };
}

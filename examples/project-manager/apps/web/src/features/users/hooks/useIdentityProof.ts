import { useMutation } from '@tanstack/react-query';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { toast } from '@project-manager/ui';

import { sendIdentityCode } from '$/features/users/api/users.api';
import { useIdentityFieldErrors } from '$/features/users/hooks/useIdentityFieldErrors';
import { useMe } from '$/features/users/hooks/useMe';
import type { IdentityFormValues } from '$/features/users/model/identity.types';
import { apiErrorMessage } from '$/shared/utils/error.utils';

export function useIdentityProof() {
  const { t } = useTranslation('users');
  const { data: user } = useMe();
  const form = useFormContext<IdentityFormValues>();
  const fieldError = useIdentityFieldErrors(form);

  const { mutate, isPending, isSuccess } = useMutation({
    mutationFn: sendIdentityCode,
    onSuccess: () => {
      form.resetField('code');
      toast.success(t('identity.codeSent'));
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, t('errors.unexpected', { ns: 'common' }))),
  });

  return {
    email: user?.email ?? '',
    register: form.register,
    fieldErrors: {
      password: fieldError('password'),
      twoFactorCode: fieldError('twoFactorCode'),
    },
    sendCode: () => mutate(),
    isSendingCode: isPending,
    hasSentCode: isSuccess,
  };
}

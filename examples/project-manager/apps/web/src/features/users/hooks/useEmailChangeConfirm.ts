import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { changeEmail } from '$/features/users/api/users.api';
import { useApplyMe } from '$/features/users/hooks/useApplyMe';
import { useIdentityErrorMessage } from '$/features/users/hooks/useIdentityErrorMessage';
import { emailedCodeFormSchema } from '$/features/users/model/identity.schema';
import { identityErrorField } from '$/features/users/utils/identity.utils';

export function useEmailChangeConfirm(newEmail: string, onChanged: () => void) {
  const { t } = useTranslation('users');
  const applyMe = useApplyMe();
  const form = useForm({
    resolver: zodResolver(emailedCodeFormSchema),
    defaultValues: { code: '' },
  });

  const { mutate, isPending, error } = useMutation({
    mutationFn: (code: string) => changeEmail({ newEmail, code }),
    onSuccess: async (updated) => {
      onChanged();
      await applyMe(updated, t('email.changed', { email: updated.email }));
    },
    onError: (mutationError) => {
      if (identityErrorField(mutationError) === 'code') {
        // Emptied before the error is set, so the next complete code submits by itself again.
        form.setValue('code', '');
        form.setError(
          'code',
          { type: 'server', message: mutationError.message },
          { shouldFocus: true },
        );
      }
    },
  });

  return {
    form,
    onSubmit: form.handleSubmit(({ code }) => mutate(code)),
    isPending,
    errorMessage: useIdentityErrorMessage(error),
  };
}

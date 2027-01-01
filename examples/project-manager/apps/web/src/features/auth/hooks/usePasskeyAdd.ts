import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { toast } from '@project-manager/ui';

import { authClient } from '$/features/auth/api/auth-client';
import { AUTH_QUERY_KEYS } from '$/features/auth/model/auth.constants';
import { passkeyNameFormSchema } from '$/features/auth/model/auth.schema';
import { authErrorMessage, throwIfAuthError } from '$/features/auth/utils/auth-errors.utils';
import { isPasskeyCancelled } from '$/features/auth/utils/passkey.utils';
import { useLocale } from '$/shared/hooks/useLocale';

export function usePasskeyAdd() {
  const locale = useLocale();
  const { t } = useTranslation('auth');
  const queryClient = useQueryClient();
  const [isOpen, setOpen] = useState(false);
  const form = useForm({
    resolver: zodResolver(passkeyNameFormSchema),
    defaultValues: { name: '' },
  });

  const { mutate, isPending, error, reset } = useMutation({
    mutationFn: async (name: string) => {
      const { error: authError } = await authClient.passkey.addPasskey(
        name.length > 0 ? { name } : undefined,
      );

      if (isPasskeyCancelled(authError)) {
        return false;
      }

      throwIfAuthError(authError);
      return true;
    },
    onSuccess: async (added) => {
      if (!added) {
        return;
      }

      setOpen(false);
      form.reset();
      await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.PASSKEYS });
      toast.success(t('account.passkeys.added'));
    },
  });

  return {
    isOpen,
    onOpenChange: (next: boolean) => {
      if (!next) {
        form.reset();
        reset();
      }
      setOpen(next);
    },
    register: form.register,
    onSubmit: form.handleSubmit((data) => mutate(data.name)),
    isPending,
    errorMessage: error === null ? null : authErrorMessage(error, locale),
  };
}

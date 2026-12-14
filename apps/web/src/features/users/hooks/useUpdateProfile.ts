import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm, useFormState } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import type { UpdateProfile } from '@stack88/schemas';

import { updateMe } from '$/features/users/api/users.api';
import { useApplyMe } from '$/features/users/hooks/useApplyMe';
import { profileFormSchema } from '$/features/users/model/profile.schema';
import type { ProfileFormUser } from '$/features/users/model/users.types';
import { apiErrorMessage } from '$/shared/utils/error.utils';

export function useUpdateProfile(user: ProfileFormUser) {
  const { t } = useTranslation('auth');
  const applyMe = useApplyMe();
  const form = useForm<UpdateProfile>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { name: user.name },
  });
  // A fresh object on every update, so the React Compiler does not cache a stale error.
  const { errors } = useFormState({ control: form.control });

  const { mutate, isPending, error } = useMutation({
    mutationFn: (input: UpdateProfile) => updateMe(input),
    onSuccess: (updated) => applyMe(updated, t('account.profile.saved')),
  });

  return {
    email: user.email,
    register: form.register,
    onSubmit: form.handleSubmit((data) => mutate(data)),
    fieldErrors: {
      name: errors.name === undefined ? undefined : t('validation.nameMin'),
    },
    isPending,
    errorMessage:
      error === null ? null : apiErrorMessage(error, t('errors.unexpected', { ns: 'common' })),
  };
}

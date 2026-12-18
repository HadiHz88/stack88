import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { USER_NAME_MAX_LENGTH, type UpdateProfile } from '@stack88/schemas';

import { updateMe } from '$/features/users/api/users.api';
import { useApplyMe } from '$/features/users/hooks/useApplyMe';
import { profileFormSchema } from '$/features/users/model/profile.schema';
import type { ProfileFormUser } from '$/features/users/model/users.types';
import { profileFieldErrorMessage } from '$/features/users/utils/profile.utils';
import { useFieldErrors } from '$/shared/hooks/useFieldErrors';
import { useLocale } from '$/shared/hooks/useLocale';
import { apiErrorMessage } from '$/shared/utils/error.utils';

export function useUpdateProfile(user: ProfileFormUser) {
  const { t } = useTranslation('users');
  const locale = useLocale();
  const applyMe = useApplyMe();
  const form = useForm<UpdateProfile>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { name: user.name },
  });
  const maxLength = new Intl.NumberFormat(locale).format(USER_NAME_MAX_LENGTH);
  const fieldError = useFieldErrors(form, (message) =>
    profileFieldErrorMessage(t, message, maxLength),
  );

  const { mutate, isPending, error } = useMutation({
    mutationFn: (input: UpdateProfile) => updateMe(input),
    onSuccess: (updated) => applyMe(updated, t('profile.saved')),
  });

  return {
    email: user.email,
    register: form.register,
    onSubmit: form.handleSubmit((data) => mutate(data)),
    fieldErrors: { name: fieldError('name') },
    isPending,
    errorMessage:
      error === null ? null : apiErrorMessage(error, t('errors.unexpected', { ns: 'common' })),
  };
}

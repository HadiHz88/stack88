import type { FieldValues, UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { identityFieldErrorMessage } from '$/features/users/utils/identity.utils';
import { useFieldErrors } from '$/shared/hooks/useFieldErrors';

export function useIdentityFieldErrors<TValues extends FieldValues, TContext, TTransformed>(
  form: UseFormReturn<TValues, TContext, TTransformed>,
) {
  const { t } = useTranslation('users');

  return useFieldErrors(form, (message) => identityFieldErrorMessage(t, message));
}

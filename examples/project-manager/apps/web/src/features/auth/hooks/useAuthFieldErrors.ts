import type { FieldValues, UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { fieldErrorMessage } from '$/features/auth/utils/auth-validation.utils';
import { useFieldErrors } from '$/shared/hooks/useFieldErrors';

export function useAuthFieldErrors<TValues extends FieldValues, TContext, TTransformed>(
  form: UseFormReturn<TValues, TContext, TTransformed>,
) {
  const { t } = useTranslation('auth');

  return useFieldErrors(form, (message) => fieldErrorMessage(t, message));
}

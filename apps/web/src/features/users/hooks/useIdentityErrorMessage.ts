import { useTranslation } from 'react-i18next';

import { identityErrorField } from '$/features/users/utils/identity.utils';
import { apiErrorMessage } from '$/shared/utils/error.utils';

// For the errors no field of the form shows.
export function useIdentityErrorMessage(error: unknown): string | null {
  const { t } = useTranslation();

  return error === null || identityErrorField(error) !== undefined
    ? null
    : apiErrorMessage(error, t('errors.unexpected'));
}

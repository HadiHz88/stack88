import type { TFunction } from 'i18next';

import { PROFILE_VALIDATION_KEYS } from '$/features/users/model/users.constants';
import type { ProfileValidationKey } from '$/features/users/model/users.types';

const VALIDATION_KEYS: ReadonlySet<string> = new Set<ProfileValidationKey>(
  Object.values(PROFILE_VALIDATION_KEYS),
);

function isProfileValidationKey(message: string): message is ProfileValidationKey {
  return VALIDATION_KEYS.has(message);
}

// `max` is the name's length cap already formatted for the reader's locale.
export function profileFieldErrorMessage(
  t: TFunction<'users'>,
  message: string | undefined,
  max: string,
): string | undefined {
  if (message === undefined) {
    return undefined;
  }

  return isProfileValidationKey(message)
    ? t(message, { max })
    : t('errors.unexpected', { ns: 'common' });
}

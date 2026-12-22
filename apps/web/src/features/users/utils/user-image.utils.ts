import type { TFunction } from 'i18next';

import { ApiError } from '@stack88/contracts/client';

import { ImageFileError } from '$/shared/utils/image-file.error';

// `size` is the cap already formatted for the reader's locale.
export function userImageErrorMessage(
  cause: Error,
  action: 'upload' | 'remove',
  t: TFunction<'users'>,
  size: string,
): string {
  if (cause instanceof ImageFileError) {
    return cause.problem === 'type'
      ? t('profile.image.errors.type')
      : t('profile.image.errors.size', { size });
  }

  if (cause instanceof ApiError) {
    return cause.message;
  }

  return action === 'upload' ? t('profile.image.errors.upload') : t('profile.image.errors.remove');
}

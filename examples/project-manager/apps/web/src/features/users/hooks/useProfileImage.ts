import type { ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { USER_IMAGE_MAX_BYTES } from '@project-manager/schemas';

import { useMe } from '$/features/users/hooks/useMe';
import { useProfileImageRemove } from '$/features/users/hooks/useProfileImageRemove';
import { useProfileImageUpload } from '$/features/users/hooks/useProfileImageUpload';
import { userImageErrorMessage } from '$/features/users/utils/user-image.utils';
import { useLocale } from '$/shared/hooks/useLocale';
import { formatMegabytes } from '$/shared/utils/image-file.utils';

export function useProfileImage() {
  const { t } = useTranslation('users');
  const locale = useLocale();
  const { data: user } = useMe();
  const upload = useProfileImageUpload();
  const removal = useProfileImageRemove();
  const hasImage = Boolean(user?.image);
  const maxSize = formatMegabytes(USER_IMAGE_MAX_BYTES, locale);

  function errorMessage(): string | null {
    if (upload.error !== null) {
      return userImageErrorMessage(upload.error, 'upload', t, maxSize);
    }

    return removal.error === null
      ? null
      : userImageErrorMessage(removal.error, 'remove', t, maxSize);
  }

  function uploadLabel(): string {
    if (upload.isPending) {
      return t('profile.image.uploading');
    }

    return hasImage ? t('profile.image.replace') : t('profile.image.upload');
  }

  return {
    name: user?.name ?? '',
    image: user?.image ?? null,
    hint: t('profile.image.hint', { size: maxSize }),
    inputRef: upload.inputRef,
    openPicker: upload.openPicker,
    onFileChange: (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      // Cleared so picking the same file again still fires a change.
      event.target.value = '';

      if (file) {
        removal.reset();
        upload.mutate(file);
      }
    },
    canRemove: hasImage,
    remove: () => {
      upload.reset();
      removal.mutate();
    },
    isUploading: upload.isPending,
    isRemoving: removal.isPending,
    isBusy: upload.isPending || removal.isPending,
    uploadLabel: uploadLabel(),
    removeLabel: removal.isPending ? t('profile.image.removing') : t('profile.image.remove'),
    errorMessage: errorMessage(),
  };
}

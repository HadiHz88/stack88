import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRef, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { ApiError } from '@stack88/contracts/client';
import { toast } from '@stack88/ui';

import { createImageUpload, updateImage, uploadToSignedUrl } from '$/features/users/api/users.api';
import { useMe } from '$/features/users/hooks/useMe';
import { UserImageFileError } from '$/features/users/model/user-image-file.error';
import { USER_IMAGE_MAX_MEGABYTES, USERS_QUERY_KEYS } from '$/features/users/model/users.constants';
import { toUserImageUploadRequest } from '$/features/users/utils/user-image.utils';
import { useLocale } from '$/shared/hooks/useLocale';

export function useProfileImage() {
  const { t } = useTranslation();
  const locale = useLocale();
  const queryClient = useQueryClient();
  const { data: user } = useMe();
  const inputRef = useRef<HTMLInputElement>(null);

  const { mutate, isPending, error } = useMutation({
    mutationFn: async (file: File) => {
      const upload = await createImageUpload(toUserImageUploadRequest(file));
      await uploadToSignedUrl(upload, file);

      return updateImage(upload.key);
    },
    onSuccess: async (updated) => {
      queryClient.setQueryData(USERS_QUERY_KEYS.ME, updated);
      // The session carries the image too, and lives in the auth feature's cache.
      await queryClient.invalidateQueries();
      toast.success(t('profile.image.saved'));
    },
  });

  const maxSize = new Intl.NumberFormat(locale).format(USER_IMAGE_MAX_MEGABYTES);

  function errorMessage(cause: Error): string {
    if (cause instanceof UserImageFileError) {
      return cause.problem === 'type'
        ? t('profile.image.errors.type')
        : t('profile.image.errors.size', { size: maxSize });
    }

    return cause instanceof ApiError ? cause.message : t('profile.image.errors.upload');
  }

  function actionLabel(): string {
    if (isPending) {
      return t('profile.image.uploading');
    }

    return user?.image ? t('profile.image.replace') : t('profile.image.upload');
  }

  return {
    name: user?.name ?? '',
    image: user?.image ?? null,
    hint: t('profile.image.hint', { size: maxSize }),
    inputRef,
    openPicker: () => inputRef.current?.click(),
    onFileChange: (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      // Cleared so picking the same file again still fires a change.
      event.target.value = '';

      if (file) {
        mutate(file);
      }
    },
    isPending,
    actionLabel: actionLabel(),
    errorMessage: error === null ? null : errorMessage(error),
  };
}

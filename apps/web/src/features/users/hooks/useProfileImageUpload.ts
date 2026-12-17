import { useMutation } from '@tanstack/react-query';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { createImageUpload, updateImage, uploadToSignedUrl } from '$/features/users/api/users.api';
import { useApplyMe } from '$/features/users/hooks/useApplyMe';
import { toUserImageUploadRequest } from '$/features/users/utils/user-image.utils';

export function useProfileImageUpload() {
  const { t } = useTranslation('users');
  const applyMe = useApplyMe();
  const inputRef = useRef<HTMLInputElement>(null);

  const mutation = useMutation({
    mutationFn: async (file: File) => {
      const target = await createImageUpload(toUserImageUploadRequest(file));
      await uploadToSignedUrl(target, file);

      return updateImage(target.key);
    },
    onSuccess: (updated) => applyMe(updated, t('profile.image.saved')),
  });

  return { ...mutation, inputRef, openPicker: () => inputRef.current?.click() };
}

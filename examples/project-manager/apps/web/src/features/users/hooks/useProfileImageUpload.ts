import { useMutation } from '@tanstack/react-query';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { USER_IMAGE_MAX_BYTES } from '@project-manager/schemas';

import { createImageUpload, updateImage } from '$/features/users/api/users.api';
import { useApplyMe } from '$/features/users/hooks/useApplyMe';
import { uploadToSignedUrl } from '$/lib/signed-upload.utils';
import { toImageUploadRequest } from '$/shared/utils/image-file.utils';

export function useProfileImageUpload() {
  const { t } = useTranslation('users');
  const applyMe = useApplyMe();
  const inputRef = useRef<HTMLInputElement>(null);

  const mutation = useMutation({
    mutationFn: async (file: File) => {
      const target = await createImageUpload(toImageUploadRequest(file, USER_IMAGE_MAX_BYTES));
      await uploadToSignedUrl(target, file);

      return updateImage(target.key);
    },
    onSuccess: (updated) => applyMe(updated, t('profile.image.saved')),
  });

  return { ...mutation, inputRef, openPicker: () => inputRef.current?.click() };
}

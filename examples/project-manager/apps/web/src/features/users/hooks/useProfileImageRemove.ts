import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { removeImage } from '$/features/users/api/users.api';
import { useApplyMe } from '$/features/users/hooks/useApplyMe';

export function useProfileImageRemove() {
  const { t } = useTranslation('users');
  const applyMe = useApplyMe();

  return useMutation({
    mutationFn: () => removeImage(),
    onSuccess: (updated) => applyMe(updated, t('profile.image.removed')),
  });
}

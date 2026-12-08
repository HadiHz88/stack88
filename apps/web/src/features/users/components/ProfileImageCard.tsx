import { useTranslation } from 'react-i18next';

import { Avatar, Button, Callout, Card, Text } from '@stack88/ui';
import { CameraIcon } from '@stack88/ui/icons';

import { useProfileImage } from '$/features/users/hooks/useProfileImage';
import { USER_IMAGE_ACCEPT } from '$/features/users/model/users.constants';

export function ProfileImageCard() {
  const { t } = useTranslation();
  const vm = useProfileImage();

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-4">
        <Avatar name={vm.name} size="xl" src={vm.image} />
        <div className="min-w-0 flex-1 space-y-1">
          <Text render={<p />} variant="label">
            {t('profile.image.title')}
          </Text>
          <Text render={<p />} variant="caption">
            {vm.hint}
          </Text>
        </div>
        <input
          accept={USER_IMAGE_ACCEPT}
          aria-label={t('profile.image.title')}
          className="sr-only"
          onChange={vm.onFileChange}
          ref={vm.inputRef}
          tabIndex={-1}
          type="file"
        />
        <Button loading={vm.isPending} onClick={vm.openPicker} size="sm" variant="outline">
          <CameraIcon aria-hidden="true" className="size-4" />
          {vm.actionLabel}
        </Button>
      </div>
      {vm.errorMessage === null ? null : <Callout variant="danger">{vm.errorMessage}</Callout>}
    </Card>
  );
}

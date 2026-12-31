import { useTranslation } from 'react-i18next';

import { Avatar, Button, Callout, Card, Text } from '@project-manager/ui';
import { CameraIcon, TrashIcon } from '@project-manager/ui/icons';

import { useProfileImage } from '$/features/users/hooks/useProfileImage';
import { IMAGE_ACCEPT } from '$/shared/utils/image-file.constants';

export function ProfileImageCard() {
  const { t } = useTranslation('users');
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
          accept={IMAGE_ACCEPT}
          aria-label={t('profile.image.title')}
          className="sr-only"
          onChange={vm.onFileChange}
          ref={vm.inputRef}
          tabIndex={-1}
          type="file"
        />
        <div className="flex flex-wrap items-center gap-2">
          {vm.canRemove ? (
            <Button
              disabled={vm.isBusy}
              loading={vm.isRemoving}
              onClick={vm.remove}
              size="sm"
              variant="ghost"
            >
              <TrashIcon aria-hidden="true" className="size-4" />
              {vm.removeLabel}
            </Button>
          ) : null}
          <Button
            disabled={vm.isBusy}
            loading={vm.isUploading}
            onClick={vm.openPicker}
            size="sm"
            variant="outline"
          >
            <CameraIcon aria-hidden="true" className="size-4" />
            {vm.uploadLabel}
          </Button>
        </div>
      </div>
      {vm.errorMessage === null ? null : <Callout variant="danger">{vm.errorMessage}</Callout>}
    </Card>
  );
}

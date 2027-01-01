import { useTranslation } from 'react-i18next';

import { Callout, Card } from '@project-manager/ui';

import { DeleteAccountCard } from '$/features/users/components/DeleteAccountCard';
import { ProfileEmailCard } from '$/features/users/components/ProfileEmailCard';
import { ProfileImageCard } from '$/features/users/components/ProfileImageCard';
import { UpdateProfileForm } from '$/features/users/components/UpdateProfileForm';
import { useMe } from '$/features/users/hooks/useMe';
import { SettingsSection } from '$/shared/components/layout/SettingsSection';
import { LoadingCard } from '$/shared/components/LoadingCard';
import { apiErrorMessage } from '$/shared/utils/error.utils';

export function ProfileSettings() {
  const { t } = useTranslation('users');
  const { data: user, isPending, error } = useMe();

  function content() {
    if (isPending) {
      return <LoadingCard />;
    }

    if (error !== null) {
      return (
        <Card>
          <Callout variant="danger">{apiErrorMessage(error, t('profile.loadError'))}</Callout>
        </Card>
      );
    }

    return (
      <div className="space-y-4">
        <ProfileImageCard />
        <UpdateProfileForm user={user} />
        <ProfileEmailCard email={user.email} />
      </div>
    );
  }

  return (
    <>
      <SettingsSection description={t('profile.description')} title={t('profile.title')}>
        {content()}
      </SettingsSection>
      <SettingsSection description={t('delete.description')} title={t('delete.title')}>
        <DeleteAccountCard />
      </SettingsSection>
    </>
  );
}

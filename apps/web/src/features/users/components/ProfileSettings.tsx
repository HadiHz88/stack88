import { useTranslation } from 'react-i18next';

import { Callout, Card } from '@stack88/ui';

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
      </div>
    );
  }

  return (
    <SettingsSection description={t('profile.description')} title={t('profile.title')}>
      {content()}
    </SettingsSection>
  );
}

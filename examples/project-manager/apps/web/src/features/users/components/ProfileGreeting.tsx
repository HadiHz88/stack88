import { useTranslation } from 'react-i18next';

import { Text } from '@project-manager/ui';

import { useMe } from '$/features/users/hooks/useMe';

export function ProfileGreeting() {
  const { t } = useTranslation('auth');
  const { data: user } = useMe();

  return (
    <div className="space-y-6">
      <Text tone="accent" variant="eyebrow">
        {t('signedIn.badge')}
      </Text>
      {user === undefined ? null : (
        <>
          <Text variant="display">{t('signedIn.greeting', { name: user.name })}</Text>
          <Text tone="muted" variant="body">
            {t('signedIn.summary', { email: user.email })}
          </Text>
        </>
      )}
    </div>
  );
}

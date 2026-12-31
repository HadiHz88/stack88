import { useTranslation } from 'react-i18next';

import { Avatar, Callout, Card, Spinner, Text } from '@project-manager/ui';

import { UserRoleBadge } from '$/features/users/components/UserRoleBadge';
import { useMe } from '$/features/users/hooks/useMe';
import { useLocale } from '$/shared/hooks/useLocale';
import { formatLongDate } from '$/shared/utils/date.utils';
import { apiErrorMessage } from '$/shared/utils/error.utils';

export function ProfileCard() {
  const { t } = useTranslation('users');
  const locale = useLocale();
  const { data: user, isPending, error } = useMe();
  const title = t('profile.cardTitle');

  if (isPending) {
    return (
      <Card title={title}>
        <div className="flex items-center gap-2">
          <Spinner size="sm" />
          <Text tone="muted" variant="body">
            {t('loading', { ns: 'common' })}
          </Text>
        </div>
      </Card>
    );
  }

  if (error !== null) {
    return (
      <Card title={title}>
        <Callout variant="danger">{apiErrorMessage(error, t('profile.loadError'))}</Callout>
      </Card>
    );
  }

  const formattedDate = formatLongDate(user.createdAt, locale);

  return (
    <Card title={title}>
      <div className="flex items-center gap-3">
        <Avatar name={user.name} size="lg" src={user.image} />
        <Text render={<p />} variant="heading" weight="medium">
          {user.name}
        </Text>
        {user.role ? <UserRoleBadge role={user.role} /> : null}
      </div>
      <Text tone="muted" variant="body">
        {user.email}
      </Text>
      <Text tone="muted" variant="body">
        {t('profile.memberSince', { date: formattedDate })}
      </Text>
    </Card>
  );
}

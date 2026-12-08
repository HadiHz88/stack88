import { useTranslation } from 'react-i18next';

import { ApiError } from '@stack88/contracts/client';
import { Avatar, Badge, Callout, Card, Spinner, Text } from '@stack88/ui';

import { useMe } from '$/features/users/hooks/useMe';
import { useLocale } from '$/shared/hooks/useLocale';
import { formatLongDate } from '$/shared/utils/date.utils';

export function ProfileCard() {
  const { t } = useTranslation();
  const locale = useLocale();
  const { data: user, isPending, error } = useMe();
  const title = t('profile.title');

  if (isPending) {
    return (
      <Card title={title}>
        <div className="flex items-center gap-2">
          <Spinner size="sm" />
          <Text tone="muted" variant="body">
            {t('loading')}
          </Text>
        </div>
      </Card>
    );
  }

  if (error !== null) {
    return (
      <Card title={title}>
        <Callout variant="danger">
          {error instanceof ApiError ? error.message : t('profile.loadError')}
        </Callout>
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
        {user.role ? <Badge className="uppercase">{user.role}</Badge> : null}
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

import { useTranslation } from 'react-i18next';

import { ApiError } from '@monostack-kit/contracts/client';
import { Badge, Callout, Card, Spinner } from '@monostack-kit/ui';

import { useMe } from '$/features/users/hooks/useMe';
import { getLocale } from '$/lib/i18n/i18n';
import { formatLongDate } from '$/shared/utils/date.utils';

export function ProfileCard() {
  const { t } = useTranslation();
  const locale = getLocale();
  const { data: user, isPending, error } = useMe();
  const title = t('profile.title');

  if (isPending) {
    return (
      <Card title={title}>
        <div className="flex items-center gap-2 text-sm text-muted">
          <Spinner size="sm" />
          <span>{t('loading')}</span>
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
      <div className="flex items-center gap-2">
        <p className="text-lg font-medium">{user.name}</p>
        {user.role ? <Badge className="uppercase">{user.role}</Badge> : null}
      </div>
      <p className="text-sm text-muted">{user.email}</p>
      <p className="text-sm text-muted">{t('profile.memberSince', { date: formattedDate })}</p>
    </Card>
  );
}

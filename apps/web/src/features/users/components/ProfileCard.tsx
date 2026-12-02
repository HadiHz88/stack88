import { useTranslation } from 'react-i18next';

import { ApiError } from '@monostack-kit/contracts/client';

import { useMe } from '$/features/users/hooks/useMe';
import { getLocale } from '$/lib/i18n/i18n';
import { SurfaceCard } from '$/shared/components/SurfaceCard';
import { formatLongDate } from '$/shared/utils/date.utils';

export function ProfileCard() {
  const { t } = useTranslation();
  const locale = getLocale();
  const { data: user, isPending, error } = useMe();
  const title = t('profile.title');

  if (isPending) {
    return (
      <SurfaceCard title={title}>
        <p className="text-sm text-muted">{t('loading')}</p>
      </SurfaceCard>
    );
  }

  if (error !== null) {
    return (
      <SurfaceCard title={title}>
        <p className="text-sm text-red-600" role="alert">
          {error instanceof ApiError ? error.message : t('profile.loadError')}
        </p>
      </SurfaceCard>
    );
  }

  const formattedDate = formatLongDate(user.createdAt, locale);

  return (
    <SurfaceCard title={title}>
      <div className="flex items-center gap-2">
        <p className="text-lg font-medium">{user.name}</p>
        {user.role ? (
          <span className="rounded border border-line px-2 py-0.5 text-xs font-medium text-muted uppercase">
            {user.role}
          </span>
        ) : null}
      </div>
      <p className="text-sm text-muted">{user.email}</p>
      <p className="text-sm text-muted">{t('profile.memberSince', { date: formattedDate })}</p>
    </SurfaceCard>
  );
}

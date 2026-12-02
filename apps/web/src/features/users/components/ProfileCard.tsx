import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { ApiError } from '$/lib/api-client';
import { getLocale } from '$/lib/i18n';

import { meQueryOptions } from '../queries/users.queries';

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 rounded-md border border-line bg-surface p-6">
      <h2 className="text-xs font-semibold tracking-[0.2em] text-muted uppercase">{title}</h2>
      {children}
    </section>
  );
}

export function ProfileCard() {
  const { t } = useTranslation();
  const locale = getLocale();
  const { data: user, isPending, error } = useQuery(meQueryOptions);
  const title = t('profile.title');

  if (isPending) {
    return (
      <Card title={title}>
        <p className="text-sm text-muted">{t('loading')}</p>
      </Card>
    );
  }

  if (error !== null) {
    return (
      <Card title={title}>
        <p className="text-sm text-red-600" role="alert">
          {error instanceof ApiError ? error.message : t('profile.loadError')}
        </p>
      </Card>
    );
  }

  const formattedDate = new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(
    new Date(user.createdAt),
  );

  return (
    <Card title={title}>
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
    </Card>
  );
}

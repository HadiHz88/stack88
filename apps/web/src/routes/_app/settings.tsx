import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Text } from '@monostack-kit/ui';

import { ActiveSessionsCard } from '$/features/auth/components/ActiveSessionsCard';
import { ChangePasswordForm } from '$/features/auth/components/ChangePasswordForm';
import { UpdateProfileForm } from '$/features/auth/components/UpdateProfileForm';
import { sessionsQueryOptions } from '$/features/auth/queries/auth.queries';
import { i18n } from '$/lib/i18n/i18n';
import { prefetchQueryQuietly } from '$/lib/query-client.utils';
import { pageTitle } from '$/lib/router.utils';

export const Route = createFileRoute('/_app/settings')({
  head: () => pageTitle(i18n.t('settings')),
  loader: ({ context }) => prefetchQueryQuietly(context.queryClient, sessionsQueryOptions),
  component: SettingsPage,
});

function SettingsPage() {
  const { t } = useTranslation('auth');

  return (
    <section className="max-w-2xl space-y-6">
      <div className="space-y-1.5">
        <Text variant="title">{t('account.title')}</Text>
        <Text tone="muted" variant="body">
          {t('account.subtitle')}
        </Text>
      </div>

      <UpdateProfileForm />
      <ChangePasswordForm />
      <ActiveSessionsCard />
    </section>
  );
}

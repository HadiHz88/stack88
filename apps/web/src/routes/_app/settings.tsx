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
import { SettingsSection } from '$/shared/components/layout/SettingsSection';

export const Route = createFileRoute('/_app/settings')({
  head: () => pageTitle(i18n.t('settings')),
  loader: ({ context }) => prefetchQueryQuietly(context.queryClient, sessionsQueryOptions),
  component: SettingsPage,
});

function SettingsPage() {
  const { t } = useTranslation('auth');

  return (
    <div className="space-y-12">
      <header className="space-y-2">
        <Text render={(props) => <h1 {...props}>{props.children}</h1>} variant="title">
          {t('account.title')}
        </Text>
        <Text tone="muted" variant="body">
          {t('account.subtitle')}
        </Text>
      </header>

      <div>
        <SettingsSection
          description={t('account.profile.description')}
          title={t('account.profile.title')}
        >
          <UpdateProfileForm />
        </SettingsSection>
        <SettingsSection
          description={t('account.password.description')}
          title={t('account.password.title')}
        >
          <ChangePasswordForm />
        </SettingsSection>
        <SettingsSection
          description={t('account.sessions.description')}
          title={t('account.sessions.title')}
        >
          <ActiveSessionsCard />
        </SettingsSection>
      </div>
    </div>
  );
}

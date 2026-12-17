import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Text } from '@stack88/ui';

import { SecuritySettings } from '$/features/auth/components/SecuritySettings';
import { passkeysQueryOptions, sessionsQueryOptions } from '$/features/auth/queries/auth.queries';
import { ProfileSettings } from '$/features/users/components/ProfileSettings';
import { meQueryOptions } from '$/features/users/queries/users.queries';
import { i18n } from '$/lib/i18n/i18n';
import { prefetchQueryQuietly } from '$/lib/query-client.utils';
import { pageTitle } from '$/lib/router.utils';

export const Route = createFileRoute('/_app/settings')({
  head: () => pageTitle(i18n.t('settings')),
  loader: ({ context }) =>
    Promise.all([
      prefetchQueryQuietly(context.queryClient, meQueryOptions),
      prefetchQueryQuietly(context.queryClient, sessionsQueryOptions),
      context.authConfig.methods.includes('passkey')
        ? prefetchQueryQuietly(context.queryClient, passkeysQueryOptions)
        : undefined,
    ]),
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
        <ProfileSettings />
        <SecuritySettings />
      </div>
    </div>
  );
}

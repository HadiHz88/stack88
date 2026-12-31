import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Tab, Tabs, TabsList, TabsPanel } from '@project-manager/ui';
import { ShieldCheckIcon, UserIcon } from '@project-manager/ui/icons';

import { SecuritySettings } from '$/features/auth/components/SecuritySettings';
import { settingsSearchSchema } from '$/features/auth/model/settings.schema';
import {
  accountsQueryOptions,
  passkeysQueryOptions,
  sessionsQueryOptions,
} from '$/features/auth/queries/auth.queries';
import { ProfileSettings } from '$/features/users/components/ProfileSettings';
import { meQueryOptions } from '$/features/users/queries/users.queries';
import { i18n } from '$/lib/i18n/i18n';
import { prefetchQueryQuietly } from '$/lib/query-client.utils';
import { pageTitle } from '$/lib/router.utils';
import { PageBreadcrumbs } from '$/shared/components/layout/PageBreadcrumbs';
import { PageHeader } from '$/shared/components/layout/PageHeader';

export const Route = createFileRoute('/_app/settings')({
  validateSearch: settingsSearchSchema,
  head: () => pageTitle(i18n.t('settings')),
  loader: ({ context }) =>
    Promise.all([
      prefetchQueryQuietly(context.queryClient, meQueryOptions),
      prefetchQueryQuietly(context.queryClient, sessionsQueryOptions),
      prefetchQueryQuietly(context.queryClient, accountsQueryOptions),
      context.authConfig.methods.includes('passkey')
        ? prefetchQueryQuietly(context.queryClient, passkeysQueryOptions)
        : undefined,
    ]),
  component: SettingsPage,
});

function SettingsPage() {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation();
  const { tab = 'profile' } = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <div className="space-y-8">
      <PageHeader
        breadcrumbs={<PageBreadcrumbs current={tCommon('settings')} />}
        description={t('account.subtitle')}
        title={t('account.title')}
      />

      <Tabs
        onValueChange={(next) =>
          void navigate({ replace: true, resetScroll: false, search: { tab: next } })
        }
        value={tab}
      >
        <TabsList activateOnFocus aria-label={t('account.title')}>
          <Tab value="profile">
            <UserIcon aria-hidden="true" />
            {t('account.tabs.profile')}
          </Tab>
          <Tab value="security">
            <ShieldCheckIcon aria-hidden="true" />
            {t('account.tabs.security')}
          </Tab>
        </TabsList>
        <TabsPanel className="pt-10" keepMounted value="profile">
          <ProfileSettings />
        </TabsPanel>
        <TabsPanel className="pt-10" keepMounted value="security">
          <SecuritySettings />
        </TabsPanel>
      </Tabs>
    </div>
  );
}

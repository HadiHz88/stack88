import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Text } from '@stack88/ui';

import { ActiveSessionsCard } from '$/features/auth/components/ActiveSessionsCard';
import { ChangePasswordForm } from '$/features/auth/components/ChangePasswordForm';
import { PasskeysCard } from '$/features/auth/components/PasskeysCard';
import { TwoFactorCard } from '$/features/auth/components/TwoFactorCard';
import { useAuthMethods } from '$/features/auth/hooks/useAuthMethods';
import { useSession } from '$/features/auth/hooks/useSession';
import { passkeysQueryOptions, sessionsQueryOptions } from '$/features/auth/queries/auth.queries';
import { ProfileImageCard } from '$/features/users/components/ProfileImageCard';
import { UpdateProfileForm } from '$/features/users/components/UpdateProfileForm';
import { meQueryOptions } from '$/features/users/queries/users.queries';
import { i18n } from '$/lib/i18n/i18n';
import { prefetchQueryQuietly } from '$/lib/query-client.utils';
import { pageTitle } from '$/lib/router.utils';
import { SettingsSection } from '$/shared/components/layout/SettingsSection';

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
  const methods = useAuthMethods();
  const { user } = useSession();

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
          description={t('profile.description', { ns: 'users' })}
          title={t('profile.title', { ns: 'users' })}
        >
          <div className="space-y-4">
            <ProfileImageCard />
            <UpdateProfileForm user={user} />
          </div>
        </SettingsSection>
        {methods.password ? (
          <SettingsSection
            description={t('account.password.description')}
            title={t('account.password.title')}
          >
            <ChangePasswordForm />
          </SettingsSection>
        ) : null}
        {/* Someone who set it up before it was turned off still needs a way to remove it. */}
        {methods.twoFactor || user.twoFactorEnabled === true ? (
          <SettingsSection
            description={t('account.twoFactor.description')}
            title={t('account.twoFactor.title')}
          >
            <TwoFactorCard />
          </SettingsSection>
        ) : null}
        {methods.passkey ? (
          <SettingsSection
            description={t('account.passkeys.description')}
            title={t('account.passkeys.title')}
          >
            <PasskeysCard />
          </SettingsSection>
        ) : null}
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

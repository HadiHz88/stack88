import { useTranslation } from 'react-i18next';

import { ActiveSessionsCard } from '$/features/auth/components/ActiveSessionsCard';
import { PasskeysCard } from '$/features/auth/components/PasskeysCard';
import { PasswordSettings } from '$/features/auth/components/PasswordSettings';
import { TwoFactorCard } from '$/features/auth/components/TwoFactorCard';
import { useSecuritySettings } from '$/features/auth/hooks/useSecuritySettings';
import { SettingsSection } from '$/shared/components/layout/SettingsSection';

export function SecuritySettings() {
  const { t } = useTranslation('auth');
  const vm = useSecuritySettings();

  return (
    <>
      {vm.showPassword ? (
        <SettingsSection
          description={
            vm.hasPassword
              ? t('account.password.description')
              : t('account.password.setDescription')
          }
          title={t('account.password.title')}
        >
          <PasswordSettings />
        </SettingsSection>
      ) : null}
      {vm.showTwoFactor ? (
        <SettingsSection
          description={t('account.twoFactor.description')}
          title={t('account.twoFactor.title')}
        >
          <TwoFactorCard />
        </SettingsSection>
      ) : null}
      {vm.showPasskeys ? (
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
    </>
  );
}

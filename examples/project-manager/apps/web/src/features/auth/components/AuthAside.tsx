import { useTranslation } from 'react-i18next';

import { Text } from '@project-manager/ui';
import {
  BrowserIcon,
  DeviceMobileIcon,
  HardDrivesIcon,
  PackageIcon,
} from '@project-manager/ui/icons';

import { AuthAsidePlate } from '$/features/auth/components/AuthAsidePlate';
import { AUTH_ASIDE_STACKS } from '$/features/auth/model/auth-aside.constants';

export function AuthAside() {
  const { t } = useTranslation('auth');

  return (
    <aside className="relative flex flex-col justify-center overflow-hidden border-s border-line bg-surface px-12 py-16 max-lg:hidden xl:px-20">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(var(--color-line-strong)_1px,transparent_1px)] mask-radial-from-30% mask-radial-to-80% bg-size-[22px_22px]"
      />
      <div className="relative mx-auto w-full max-w-md space-y-12">
        <ul aria-label={t('aside.surfaces')} className="space-y-3">
          <AuthAsidePlate
            current={t('aside.here')}
            icon={BrowserIcon}
            label={t('aside.web')}
            stack={AUTH_ASIDE_STACKS.web}
          />
          <AuthAsidePlate
            className="ms-10 me-0 xl:ms-16"
            icon={HardDrivesIcon}
            label={t('aside.api')}
            stack={AUTH_ASIDE_STACKS.api}
          />
          <AuthAsidePlate
            className="ms-4 me-6"
            icon={DeviceMobileIcon}
            label={t('aside.mobile')}
            stack={AUTH_ASIDE_STACKS.mobile}
          />
          <AuthAsidePlate
            className="ms-14 xl:ms-20"
            icon={PackageIcon}
            label={t('aside.packages')}
            stack={AUTH_ASIDE_STACKS.packages}
          />
        </ul>
        <div className="space-y-3">
          <Text render={<p />} variant="title">
            {t('aside.title')}
          </Text>
          <Text tone="muted">{t('aside.body')}</Text>
        </div>
      </div>
    </aside>
  );
}

import { useTranslation } from 'react-i18next';

import { localeDirection } from '@project-manager/i18n';
import { Toaster } from '@project-manager/ui';

import { useLocale } from '$/shared/hooks/useLocale';
import { useThemeStore } from '$/shared/store/theme.store';

export function AppToaster() {
  const { t } = useTranslation();
  const mode = useThemeStore((state) => state.mode);
  const dir = localeDirection(useLocale());

  return (
    <Toaster
      closeLabel={t('closeNotification')}
      dir={dir}
      label={t('notifications')}
      position={dir === 'rtl' ? 'bottom-left' : 'bottom-right'}
      theme={mode}
    />
  );
}

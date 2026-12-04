import { localeDirection } from '@monostack-kit/i18n';
import { Toaster } from '@monostack-kit/ui';

import { useLocale } from '$/shared/hooks/useLocale';
import { useThemeStore } from '$/shared/store/theme.store';

export function AppToaster() {
  const mode = useThemeStore((state) => state.mode);
  const dir = localeDirection(useLocale());

  return (
    <Toaster dir={dir} position={dir === 'rtl' ? 'bottom-left' : 'bottom-right'} theme={mode} />
  );
}

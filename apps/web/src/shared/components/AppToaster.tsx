import { localeDirection } from '@stack88/i18n';
import { Toaster } from '@stack88/ui';

import { useLocale } from '$/shared/hooks/useLocale';
import { useThemeStore } from '$/shared/store/theme.store';

export function AppToaster() {
  const mode = useThemeStore((state) => state.mode);
  const dir = localeDirection(useLocale());

  return (
    <Toaster dir={dir} position={dir === 'rtl' ? 'bottom-left' : 'bottom-right'} theme={mode} />
  );
}

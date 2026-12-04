import { Toaster } from '@monostack-kit/ui';

import { useThemeStore } from '$/shared/store/theme.store';

export function AppToaster() {
  const mode = useThemeStore((state) => state.mode);

  return <Toaster theme={mode} />;
}

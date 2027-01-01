import { isLocale } from '@project-manager/i18n';

import { useSession } from '$/features/auth/hooks/useSession';
import { useSignOut } from '$/features/auth/hooks/useSignOut';
import { setLocale } from '$/lib/i18n/i18n';
import { useLocale } from '$/shared/hooks/useLocale';
import { useThemeStore } from '$/shared/store/theme.store';
import { isThemeMode } from '$/shared/store/theme.utils';

export function useAccountMenu() {
  const { user } = useSession();
  const { signOut, isPending: isSigningOut } = useSignOut();
  const themeMode = useThemeStore((state) => state.mode);
  const setThemeMode = useThemeStore((state) => state.setMode);
  const locale = useLocale();

  return {
    user,
    signOut: () => signOut(),
    isSigningOut,
    themeMode,
    changeThemeMode: (next: string) => {
      if (isThemeMode(next)) {
        setThemeMode(next);
      }
    },
    locale,
    changeLocale: (next: string) => {
      if (isLocale(next)) {
        void setLocale(next);
      }
    },
  };
}

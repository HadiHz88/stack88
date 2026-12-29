import { useBackupCodesRegenerate } from '$/features/auth/hooks/useBackupCodesRegenerate';
import { useHasPassword } from '$/features/auth/hooks/useHasPassword';
import { useSession } from '$/features/auth/hooks/useSession';
import { useTwoFactorDisable } from '$/features/auth/hooks/useTwoFactorDisable';
import { useTwoFactorEnable } from '$/features/auth/hooks/useTwoFactorEnable';

export function useTwoFactorSettings() {
  const { user } = useSession();
  const hasPassword = useHasPassword();
  const enable = useTwoFactorEnable();
  const disable = useTwoFactorDisable();
  const backupCodes = useBackupCodesRegenerate();

  return {
    isEnabled: user.twoFactorEnabled === true,
    // Turning it on asks for the password.
    needsPassword: hasPassword === false,
    enable,
    disable,
    backupCodes,
  };
}

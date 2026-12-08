import { useBackupCodesRegenerate } from '$/features/auth/hooks/useBackupCodesRegenerate';
import { useSession } from '$/features/auth/hooks/useSession';
import { useTwoFactorDisable } from '$/features/auth/hooks/useTwoFactorDisable';
import { useTwoFactorEnable } from '$/features/auth/hooks/useTwoFactorEnable';

export function useTwoFactorSettings() {
  const { user } = useSession();
  const enable = useTwoFactorEnable();
  const disable = useTwoFactorDisable();
  const backupCodes = useBackupCodesRegenerate();

  return {
    isEnabled: user.twoFactorEnabled === true,
    enable,
    disable,
    backupCodes,
  };
}

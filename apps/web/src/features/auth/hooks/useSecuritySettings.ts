import { useAuthMethods } from '$/features/auth/hooks/useAuthMethods';
import { useSession } from '$/features/auth/hooks/useSession';

export function useSecuritySettings() {
  const methods = useAuthMethods();
  const { user } = useSession();

  return {
    showPassword: methods.password,
    // Someone who set it up before it was turned off still needs a way to remove it.
    showTwoFactor: methods.twoFactor || user.twoFactorEnabled === true,
    showPasskeys: methods.passkey,
  };
}

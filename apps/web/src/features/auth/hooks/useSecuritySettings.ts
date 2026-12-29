import { useAuthMethods } from '$/features/auth/hooks/useAuthMethods';
import { useHasPassword } from '$/features/auth/hooks/useHasPassword';
import { useSession } from '$/features/auth/hooks/useSession';

export function useSecuritySettings() {
  const methods = useAuthMethods();
  const { user } = useSession();
  const hasPassword = useHasPassword();

  return {
    showPassword: methods.password,
    // Choosing a first password signs every device out; changing one does not.
    hasPassword: hasPassword !== false,
    // Someone who set it up before it was turned off still needs a way to remove it.
    showTwoFactor: methods.twoFactor || user.twoFactorEnabled === true,
    showPasskeys: methods.passkey,
  };
}

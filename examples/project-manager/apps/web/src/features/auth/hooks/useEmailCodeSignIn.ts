import { authClient } from '$/features/auth/api/auth-client';
import { useCodeVerification } from '$/features/auth/hooks/useCodeVerification';
import { useCompleteSignIn } from '$/features/auth/hooks/useCompleteSignIn';
import { useResendCode } from '$/features/auth/hooks/useResendCode';
import { throwIfAuthError } from '$/features/auth/utils/auth-errors.utils';

// `name` is only kept when the code creates the account.
export function useEmailCodeSignIn(email: string, redirect: string | undefined, name?: string) {
  const completeSignIn = useCompleteSignIn(redirect);
  const verification = useCodeVerification({
    verify: async (otp) => {
      const { data, error } = await authClient.signIn.emailOtp({
        email,
        otp,
        ...(name === undefined ? {} : { name }),
      });
      throwIfAuthError(error);

      return data;
    },
    onVerified: completeSignIn,
  });
  const { resend, isResending } = useResendCode(async () => {
    const { error } = await authClient.emailOtp.sendVerificationOtp({ email, type: 'sign-in' });
    throwIfAuthError(error);
  });

  return { ...verification, resend, isResending };
}

import { authClient } from '$/features/auth/api/auth-client';
import { useCodeVerification } from '$/features/auth/hooks/useCodeVerification';
import { useResendCode } from '$/features/auth/hooks/useResendCode';
import { throwIfAuthError } from '$/features/auth/utils/auth-errors.utils';

type Options = {
  email: string;
  onVerified: (response: unknown) => Promise<void> | void;
};

export function useVerifyEmail({ email, onVerified }: Options) {
  const verification = useCodeVerification({
    verify: async (otp) => {
      const { data, error } = await authClient.emailOtp.verifyEmail({ email, otp });
      throwIfAuthError(error);

      return data;
    },
    onVerified,
  });
  const { resend, isResending } = useResendCode(async () => {
    const { error } = await authClient.emailOtp.sendVerificationOtp({
      email,
      type: 'email-verification',
    });
    throwIfAuthError(error);
  });

  return { ...verification, resend, isResending };
}

import { useCompleteSignIn } from '$/features/auth/hooks/useCompleteSignIn';
import { useVerifyEmail } from '$/features/auth/hooks/useVerifyEmail';

// The API signs the account in once its email is confirmed (`autoSignInAfterVerification`).
export function useVerifyEmailSignIn(email: string, redirect: string | undefined) {
  const completeSignIn = useCompleteSignIn(redirect);

  return useVerifyEmail({ email, onVerified: completeSignIn });
}

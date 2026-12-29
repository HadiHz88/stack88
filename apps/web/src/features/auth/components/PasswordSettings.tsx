import { ChangePasswordForm } from '$/features/auth/components/ChangePasswordForm';
import { SetPasswordCard } from '$/features/auth/components/SetPasswordCard';
import { useHasPassword } from '$/features/auth/hooks/useHasPassword';
import { LoadingCard } from '$/shared/components/LoadingCard';

export function PasswordSettings() {
  const hasPassword = useHasPassword();

  if (hasPassword === undefined) {
    return <LoadingCard />;
  }

  return hasPassword ? <ChangePasswordForm /> : <SetPasswordCard />;
}

import { useTranslation } from 'react-i18next';

import { Button } from '@project-manager/ui';

import { useSignOut } from '$/features/auth/hooks/useSignOut';

export function SignOutButton() {
  const { t } = useTranslation('auth');
  const { signOut, isPending } = useSignOut();

  return (
    <Button loading={isPending} onClick={() => signOut()} variant="outline">
      {isPending ? t('signedIn.signingOut') : t('signedIn.signOut')}
    </Button>
  );
}

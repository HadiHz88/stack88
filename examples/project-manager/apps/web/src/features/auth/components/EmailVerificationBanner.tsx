import { useTranslation } from 'react-i18next';

import { Button, Callout, Dialog } from '@project-manager/ui';

import { CodeForm } from '$/features/auth/components/CodeForm';
import { useEmailVerificationBanner } from '$/features/auth/hooks/useEmailVerificationBanner';

export function EmailVerificationBanner() {
  const { t } = useTranslation('auth');
  const vm = useEmailVerificationBanner();

  if (!vm.isVisible) {
    return null;
  }

  const { resend, isResending, ...verification } = vm.verification;

  return (
    <>
      <Callout className="mb-10" variant="warning">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>{t('account.emailVerification.body', { email: vm.email })}</span>
          <Button onClick={() => vm.setDialogOpen(true)} size="sm" variant="outline">
            {t('account.emailVerification.open')}
          </Button>
        </div>
      </Callout>
      <Dialog
        description={t('account.emailVerification.dialogBody', { email: vm.email })}
        onOpenChange={vm.setDialogOpen}
        open={vm.isDialogOpen}
        title={t('account.emailVerification.title')}
      >
        <CodeForm
          isResending={isResending}
          onResend={resend}
          pendingLabel={t('verifyEmail.submitting')}
          submitLabel={t('verifyEmail.submit')}
          verification={verification}
        />
      </Dialog>
    </>
  );
}

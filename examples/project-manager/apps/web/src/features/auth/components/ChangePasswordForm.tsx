import { useTranslation } from 'react-i18next';

import { Button, Callout, Card, PasswordField } from '@project-manager/ui';

import { useChangePassword } from '$/features/auth/hooks/useChangePassword';

export function ChangePasswordForm() {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation();
  const { register, onSubmit, fieldErrors, isPending, errorMessage } = useChangePassword();

  return (
    <Card padding="none" render={<form noValidate onSubmit={(event) => void onSubmit(event)} />}>
      <div className="flex flex-col gap-4 p-6">
        <PasswordField
          {...register('currentPassword')}
          autoComplete="current-password"
          error={fieldErrors.currentPassword}
          label={t('fields.currentPassword')}
          revealLabel={tCommon('showPassword')}
        />
        <PasswordField
          {...register('newPassword')}
          autoComplete="new-password"
          error={fieldErrors.newPassword}
          label={t('fields.newPassword')}
          revealLabel={tCommon('showPassword')}
        />

        {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}
      </div>
      <div className="flex justify-end border-t border-line px-6 py-3">
        <Button loading={isPending} type="submit">
          {isPending ? t('account.password.submitting') : t('account.password.submit')}
        </Button>
      </div>
    </Card>
  );
}

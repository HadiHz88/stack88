import { useTranslation } from 'react-i18next';

import { Button, Callout, Card, FormField } from '@monostack-kit/ui';

import { useChangePassword } from '$/features/auth/hooks/useChangePassword';

export function ChangePasswordForm() {
  const { t } = useTranslation('auth');
  const { register, onSubmit, fieldErrors, isPending, isSuccess, errorMessage } =
    useChangePassword();

  return (
    <Card title={t('account.password.title')}>
      <form className="flex flex-col gap-4" noValidate onSubmit={(event) => void onSubmit(event)}>
        <FormField
          {...register('currentPassword')}
          autoComplete="current-password"
          error={fieldErrors.currentPassword}
          label={t('fields.currentPassword')}
          type="password"
        />
        <FormField
          {...register('newPassword')}
          autoComplete="new-password"
          error={fieldErrors.newPassword}
          label={t('fields.newPassword')}
          type="password"
        />

        {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}
        {isSuccess && errorMessage === null ? (
          <Callout variant="success">{t('account.password.saved')}</Callout>
        ) : null}

        <div className="flex justify-end">
          <Button loading={isPending} type="submit">
            {isPending ? t('account.password.submitting') : t('account.password.submit')}
          </Button>
        </div>
      </form>
    </Card>
  );
}

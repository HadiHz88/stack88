import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Button, buttonVariants, Callout, PasswordField, Text } from '@project-manager/ui';

import { useResetPassword } from '$/features/auth/hooks/useResetPassword';

type Props = {
  token: string;
};

export function ResetPasswordForm({ token }: Props) {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation();
  const { register, onSubmit, fieldErrors, isPending, isSuccess, errorMessage } =
    useResetPassword(token);

  if (isSuccess) {
    return (
      <output className="block space-y-4">
        <div className="space-y-1.5">
          <Text variant="label">{t('resetPassword.successTitle')}</Text>
          <Text tone="muted" variant="body">
            {t('resetPassword.successBody')}
          </Text>
        </div>
        <Link className={buttonVariants({ variant: 'primary' })} to="/sign-in">
          {t('resetPassword.signInNow')}
        </Link>
      </output>
    );
  }

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={(event) => void onSubmit(event)}>
      <PasswordField
        {...register('newPassword')}
        autoComplete="new-password"
        error={fieldErrors.newPassword}
        label={t('fields.newPassword')}
        revealLabel={tCommon('showPassword')}
      />

      {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}

      <Button loading={isPending} type="submit">
        {isPending ? t('resetPassword.submitting') : t('resetPassword.submit')}
      </Button>
    </form>
  );
}

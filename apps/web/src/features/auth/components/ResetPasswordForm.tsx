import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Button, buttonVariants, Callout, FormField, Text } from '@monostack-kit/ui';

import { useResetPassword } from '$/features/auth/hooks/useResetPassword';
import { resetPasswordFormSchema } from '$/features/auth/model/auth.schema';
import { resolveAuthValidationKey } from '$/features/auth/utils/auth-validation.utils';

type Props = {
  token: string;
};

export function ResetPasswordForm({ token }: Props) {
  const { t } = useTranslation('auth');
  const { resetPassword, isPending, isSuccess, errorMessage } = useResetPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: { newPassword: '' },
  });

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

  const passwordError = resolveAuthValidationKey(errors.newPassword?.message);

  return (
    <form
      className="flex flex-col gap-4"
      noValidate
      onSubmit={(event) =>
        void handleSubmit((data) => resetPassword({ token, newPassword: data.newPassword }))(event)
      }
    >
      <FormField
        {...register('newPassword')}
        autoComplete="new-password"
        error={passwordError ? t(passwordError) : undefined}
        label={t('fields.newPassword')}
        type="password"
      />

      {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}

      <Button loading={isPending} type="submit">
        {isPending ? t('resetPassword.submitting') : t('resetPassword.submit')}
      </Button>
    </form>
  );
}

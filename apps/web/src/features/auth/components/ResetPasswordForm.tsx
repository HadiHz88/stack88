import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useResetPassword } from '$/features/auth/hooks/useResetPassword';
import { resetPasswordFormSchema } from '$/features/auth/model/auth.schema';
import { resolveAuthValidationKey } from '$/features/auth/utils/auth-validation.utils';
import { FormField } from '$/shared/components/FormField';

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
      <output className="block space-y-4 text-sm">
        <div className="space-y-1.5">
          <p className="font-medium text-ink">{t('resetPassword.successTitle')}</p>
          <p className="text-muted">{t('resetPassword.successBody')}</p>
        </div>
        <Link
          className="inline-block rounded-md bg-accent px-4 py-2 font-medium text-white"
          to="/sign-in"
        >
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

      {errorMessage === null ? null : (
        <p className="text-sm text-danger" role="alert">
          {errorMessage}
        </p>
      )}

      <button
        className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        disabled={isPending}
        type="submit"
      >
        {isPending ? t('resetPassword.submitting') : t('resetPassword.submit')}
      </button>
    </form>
  );
}

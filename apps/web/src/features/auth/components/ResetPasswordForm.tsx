import { Link } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { z } from 'zod';

import { useI18n } from '$/lib/i18n';

import { useResetPassword } from '../hooks/useResetPassword';
import { resetPasswordFormSchema, type AuthValidationKey } from '../model/auth-form-schemas';
import { FormField } from './FormField';

type Props = {
  token: string;
};

export function ResetPasswordForm({ token }: Props) {
  const { t } = useI18n();
  const [newPassword, setNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState<AuthValidationKey | undefined>();
  const { resetPassword, isPending, isSuccess, errorMessage } = useResetPassword();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = resetPasswordFormSchema.safeParse({ newPassword });

    if (!parsed.success) {
      const { fieldErrors } = z.flattenError(parsed.error);
      setPasswordError(fieldErrors.newPassword?.[0] as AuthValidationKey | undefined);
      return;
    }

    setPasswordError(undefined);
    resetPassword({ token, newPassword: parsed.data.newPassword });
  }

  if (isSuccess) {
    return (
      <div className="space-y-4 text-sm" role="status">
        <div className="space-y-1.5">
          <p className="font-medium text-ink">{t('auth.resetPassword.successTitle')}</p>
          <p className="text-muted">{t('auth.resetPassword.successBody')}</p>
        </div>
        <Link
          className="inline-block rounded-md bg-accent px-4 py-2 font-medium text-white"
          to="/sign-in"
        >
          {t('auth.resetPassword.signInNow')}
        </Link>
      </div>
    );
  }

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
      <FormField
        autoComplete="new-password"
        error={passwordError ? t(passwordError) : undefined}
        label={t('auth.fields.newPassword')}
        name="newPassword"
        onChange={setNewPassword}
        type="password"
        value={newPassword}
      />

      {errorMessage === null ? null : (
        <p className="text-sm text-red-600" role="alert">
          {errorMessage}
        </p>
      )}

      <button
        className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        disabled={isPending}
        type="submit"
      >
        {isPending ? t('auth.resetPassword.submitting') : t('auth.resetPassword.submit')}
      </button>
    </form>
  );
}

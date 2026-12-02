import { useState, type FormEvent } from 'react';
import { z } from 'zod';

import { useI18n } from '$/lib/i18n';

import { useForgotPassword } from '../hooks/useForgotPassword';
import { forgotPasswordFormSchema, type AuthValidationKey } from '../model/auth-form-schemas';
import { FormField } from './FormField';

export function ForgotPasswordForm() {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<AuthValidationKey | undefined>();
  const { requestReset, isPending, isSuccess, submittedEmail, errorMessage } = useForgotPassword();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = forgotPasswordFormSchema.safeParse({ email });

    if (!parsed.success) {
      const { fieldErrors } = z.flattenError(parsed.error);
      setEmailError(fieldErrors.email?.[0] as AuthValidationKey | undefined);
      return;
    }

    setEmailError(undefined);
    requestReset(parsed.data.email);
  }

  if (isSuccess) {
    return (
      <div className="space-y-2 text-sm" role="status">
        <p className="font-medium text-ink">{t('auth.forgotPassword.sentTitle')}</p>
        <p className="text-muted">{t('auth.forgotPassword.sentBody', { email: submittedEmail })}</p>
      </div>
    );
  }

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
      <FormField
        autoComplete="email"
        error={emailError ? t(emailError) : undefined}
        label={t('auth.fields.email')}
        name="email"
        onChange={setEmail}
        type="email"
        value={email}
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
        {isPending ? t('auth.forgotPassword.submitting') : t('auth.forgotPassword.submit')}
      </button>
    </form>
  );
}

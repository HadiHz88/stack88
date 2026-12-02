import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { useForgotPassword } from '$/features/auth/hooks/useForgotPassword';
import { forgotPasswordFormSchema } from '$/features/auth/model/auth.schema';
import type { AuthValidationKey } from '$/features/auth/model/auth.types';
import { extractAuthFieldErrors } from '$/features/auth/utils/auth-validation.utils';
import { FormField } from '$/shared/components/FormField';

export function ForgotPasswordForm() {
  const { t } = useTranslation('auth');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<AuthValidationKey | undefined>();
  const { requestReset, isPending, isSuccess, submittedEmail, errorMessage } = useForgotPassword();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = forgotPasswordFormSchema.safeParse({ email });

    if (!parsed.success) {
      setEmailError(extractAuthFieldErrors(parsed.error, ['email']).email);
      return;
    }

    setEmailError(undefined);
    requestReset(parsed.data.email);
  }

  if (isSuccess) {
    return (
      <output className="block space-y-2 text-sm">
        <p className="font-medium text-ink">{t('forgotPassword.sentTitle')}</p>
        <p className="text-muted">{t('forgotPassword.sentBody', { email: submittedEmail })}</p>
      </output>
    );
  }

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
      <FormField
        autoComplete="email"
        error={emailError ? t(emailError) : undefined}
        label={t('fields.email')}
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
        {isPending ? t('forgotPassword.submitting') : t('forgotPassword.submit')}
      </button>
    </form>
  );
}

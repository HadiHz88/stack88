import { Link } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { useSignIn } from '$/features/auth/hooks/useSignIn';
import { signInFormSchema } from '$/features/auth/model/auth.schema';
import type { AuthValidationKey } from '$/features/auth/model/auth.types';
import { extractAuthFieldErrors } from '$/features/auth/utils/auth-validation.utils';
import { FormField } from '$/shared/components/FormField';

type Props = {
  redirect: string | undefined;
};

type FieldErrors = Partial<Record<'email' | 'password', AuthValidationKey>>;

export function SignInForm({ redirect }: Props) {
  const { t } = useTranslation('auth');
  const [values, setValues] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const { signIn, isPending, errorMessage } = useSignIn(redirect);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = signInFormSchema.safeParse(values);

    if (!parsed.success) {
      setFieldErrors(extractAuthFieldErrors(parsed.error, ['email', 'password']));
      return;
    }

    setFieldErrors({});
    signIn(parsed.data);
  }

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
      <FormField
        autoComplete="email"
        error={fieldErrors.email ? t(fieldErrors.email) : undefined}
        label={t('fields.email')}
        name="email"
        onChange={(email) => setValues((current) => ({ ...current, email }))}
        type="email"
        value={values.email}
      />
      <div className="space-y-1.5">
        <FormField
          autoComplete="current-password"
          error={fieldErrors.password ? t(fieldErrors.password) : undefined}
          label={t('fields.password')}
          name="password"
          onChange={(password) => setValues((current) => ({ ...current, password }))}
          type="password"
          value={values.password}
        />
        <div className="text-right">
          <Link className="text-xs font-medium text-accent" to="/forgot-password">
            {t('signIn.forgotPassword')}
          </Link>
        </div>
      </div>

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
        {isPending ? t('signIn.submitting') : t('signIn.submit')}
      </button>
    </form>
  );
}

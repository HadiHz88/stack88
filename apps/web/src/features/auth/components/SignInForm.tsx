import { Link } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { z } from 'zod';

import { useI18n } from '$/lib/i18n';

import { useSignIn } from '../hooks/useSignIn';
import { signInFormSchema, type AuthValidationKey } from '../model/auth-form-schemas';
import { FormField } from './FormField';

type Props = {
  redirect: string | undefined;
};

type FieldErrors = Partial<Record<'email' | 'password', AuthValidationKey>>;

export function SignInForm({ redirect }: Props) {
  const { t } = useI18n();
  const [values, setValues] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const { signIn, isPending, errorMessage } = useSignIn(redirect);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = signInFormSchema.safeParse(values);

    if (!parsed.success) {
      const { fieldErrors: issues } = z.flattenError(parsed.error);

      setFieldErrors({
        email: issues.email?.[0] as AuthValidationKey | undefined,
        password: issues.password?.[0] as AuthValidationKey | undefined,
      });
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
        label={t('auth.fields.email')}
        name="email"
        onChange={(email) => setValues((current) => ({ ...current, email }))}
        type="email"
        value={values.email}
      />
      <div className="space-y-1.5">
        <FormField
          autoComplete="current-password"
          error={fieldErrors.password ? t(fieldErrors.password) : undefined}
          label={t('auth.fields.password')}
          name="password"
          onChange={(password) => setValues((current) => ({ ...current, password }))}
          type="password"
          value={values.password}
        />
        <div className="text-right">
          <Link className="text-xs font-medium text-accent" to="/forgot-password">
            {t('auth.signIn.forgotPassword')}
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
        {isPending ? t('auth.signIn.submitting') : t('auth.signIn.submit')}
      </button>
    </form>
  );
}

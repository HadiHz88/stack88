import { useState, type FormEvent } from 'react';
import { z } from 'zod';

import { useI18n } from '$/lib/i18n';

import { useSignUp } from '../hooks/useSignUp';
import { signUpFormSchema, type AuthValidationKey } from '../model/auth-form-schemas';
import { FormField } from './FormField';

type Props = {
  redirect: string | undefined;
};

type FieldErrors = Partial<Record<'name' | 'email' | 'password', AuthValidationKey>>;

export function SignUpForm({ redirect }: Props) {
  const { t } = useI18n();
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const { signUp, isPending, errorMessage } = useSignUp(redirect);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = signUpFormSchema.safeParse(values);

    if (!parsed.success) {
      const { fieldErrors: issues } = z.flattenError(parsed.error);

      setFieldErrors({
        name: issues.name?.[0] as AuthValidationKey | undefined,
        email: issues.email?.[0] as AuthValidationKey | undefined,
        password: issues.password?.[0] as AuthValidationKey | undefined,
      });
      return;
    }

    setFieldErrors({});
    signUp(parsed.data);
  }

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
      <FormField
        autoComplete="name"
        error={fieldErrors.name ? t(fieldErrors.name) : undefined}
        label={t('auth.fields.name')}
        name="name"
        onChange={(name) => setValues((current) => ({ ...current, name }))}
        value={values.name}
      />
      <FormField
        autoComplete="email"
        error={fieldErrors.email ? t(fieldErrors.email) : undefined}
        label={t('auth.fields.email')}
        name="email"
        onChange={(email) => setValues((current) => ({ ...current, email }))}
        type="email"
        value={values.email}
      />
      <FormField
        autoComplete="new-password"
        error={fieldErrors.password ? t(fieldErrors.password) : undefined}
        label={t('auth.fields.password')}
        name="password"
        onChange={(password) => setValues((current) => ({ ...current, password }))}
        type="password"
        value={values.password}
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
        {isPending ? t('auth.signUp.submitting') : t('auth.signUp.submit')}
      </button>
    </form>
  );
}

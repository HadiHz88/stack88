import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { useSignUp } from '$/features/auth/hooks/useSignUp';
import { signUpFormSchema } from '$/features/auth/model/auth.schema';
import type { AuthValidationKey } from '$/features/auth/model/auth.types';
import { extractAuthFieldErrors } from '$/features/auth/utils/auth-validation.utils';
import { FormField } from '$/shared/components/FormField';

type Props = {
  redirect: string | undefined;
};

type FieldErrors = Partial<Record<'name' | 'email' | 'password', AuthValidationKey>>;

export function SignUpForm({ redirect }: Props) {
  const { t } = useTranslation('auth');
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const { signUp, isPending, errorMessage } = useSignUp(redirect);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = signUpFormSchema.safeParse(values);

    if (!parsed.success) {
      setFieldErrors(extractAuthFieldErrors(parsed.error, ['name', 'email', 'password']));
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
        label={t('fields.name')}
        name="name"
        onChange={(name) => setValues((current) => ({ ...current, name }))}
        value={values.name}
      />
      <FormField
        autoComplete="email"
        error={fieldErrors.email ? t(fieldErrors.email) : undefined}
        label={t('fields.email')}
        name="email"
        onChange={(email) => setValues((current) => ({ ...current, email }))}
        type="email"
        value={values.email}
      />
      <FormField
        autoComplete="new-password"
        error={fieldErrors.password ? t(fieldErrors.password) : undefined}
        label={t('fields.password')}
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
        {isPending ? t('signUp.submitting') : t('signUp.submit')}
      </button>
    </form>
  );
}

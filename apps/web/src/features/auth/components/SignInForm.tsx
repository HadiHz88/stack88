import { useState, type FormEvent } from 'react';
import { z } from 'zod';

import { useSignIn } from '../hooks/useSignIn';
import { signInFormSchema } from '../model/auth-form-schemas';
import { FormField } from './FormField';

type Props = {
  redirect: string | undefined;
};

type FieldErrors = Partial<Record<'email' | 'password', string>>;

export function SignInForm({ redirect }: Props) {
  const [values, setValues] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const { signIn, isPending, errorMessage } = useSignIn(redirect);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = signInFormSchema.safeParse(values);

    if (!parsed.success) {
      const { fieldErrors: issues } = z.flattenError(parsed.error);

      setFieldErrors({ email: issues.email?.[0], password: issues.password?.[0] });
      return;
    }

    setFieldErrors({});
    signIn(parsed.data);
  }

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
      <FormField
        autoComplete="email"
        error={fieldErrors.email}
        label="Email"
        name="email"
        onChange={(email) => setValues((current) => ({ ...current, email }))}
        type="email"
        value={values.email}
      />
      <FormField
        autoComplete="current-password"
        error={fieldErrors.password}
        label="Password"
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
        {isPending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}

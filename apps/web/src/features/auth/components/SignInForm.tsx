import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useSignIn } from '$/features/auth/hooks/useSignIn';
import { signInFormSchema } from '$/features/auth/model/auth.schema';
import type { SignInInput } from '$/features/auth/model/auth.types';
import { resolveAuthValidationKey } from '$/features/auth/utils/auth-validation.utils';
import { FormField } from '$/shared/components/FormField';

type Props = {
  redirect: string | undefined;
};

export function SignInForm({ redirect }: Props) {
  const { t } = useTranslation('auth');
  const { signIn, isPending, errorMessage } = useSignIn(redirect);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInInput>({
    resolver: zodResolver(signInFormSchema),
    defaultValues: { email: '', password: '' },
  });

  const emailError = resolveAuthValidationKey(errors.email?.message);
  const passwordError = resolveAuthValidationKey(errors.password?.message);

  return (
    <form
      className="flex flex-col gap-4"
      noValidate
      onSubmit={(event) => void handleSubmit((data) => signIn(data))(event)}
    >
      <FormField
        {...register('email')}
        autoComplete="email"
        error={emailError ? t(emailError) : undefined}
        label={t('fields.email')}
        type="email"
      />
      <div className="space-y-1.5">
        <FormField
          {...register('password')}
          autoComplete="current-password"
          error={passwordError ? t(passwordError) : undefined}
          label={t('fields.password')}
          type="password"
        />
        <div className="text-end">
          <Link className="text-xs font-medium text-accent" to="/forgot-password">
            {t('signIn.forgotPassword')}
          </Link>
        </div>
      </div>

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
        {isPending ? t('signIn.submitting') : t('signIn.submit')}
      </button>
    </form>
  );
}

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useSignUp } from '$/features/auth/hooks/useSignUp';
import { signUpFormSchema } from '$/features/auth/model/auth.schema';
import type { SignUpInput } from '$/features/auth/model/auth.types';
import { resolveAuthValidationKey } from '$/features/auth/utils/auth-validation.utils';
import { FormField } from '$/shared/components/FormField';

type Props = {
  redirect: string | undefined;
};

export function SignUpForm({ redirect }: Props) {
  const { t } = useTranslation('auth');
  const { signUp, isPending, errorMessage } = useSignUp(redirect);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpInput>({
    resolver: zodResolver(signUpFormSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  const nameError = resolveAuthValidationKey(errors.name?.message);
  const emailError = resolveAuthValidationKey(errors.email?.message);
  const passwordError = resolveAuthValidationKey(errors.password?.message);

  return (
    <form
      className="flex flex-col gap-4"
      noValidate
      onSubmit={(event) => void handleSubmit((data) => signUp(data))(event)}
    >
      <FormField
        {...register('name')}
        autoComplete="name"
        error={nameError ? t(nameError) : undefined}
        label={t('fields.name')}
      />
      <FormField
        {...register('email')}
        autoComplete="email"
        error={emailError ? t(emailError) : undefined}
        label={t('fields.email')}
        type="email"
      />
      <FormField
        {...register('password')}
        autoComplete="new-password"
        error={passwordError ? t(passwordError) : undefined}
        label={t('fields.password')}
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
        {isPending ? t('signUp.submitting') : t('signUp.submit')}
      </button>
    </form>
  );
}

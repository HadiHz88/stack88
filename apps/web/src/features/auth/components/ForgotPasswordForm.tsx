import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useForgotPassword } from '$/features/auth/hooks/useForgotPassword';
import { forgotPasswordFormSchema } from '$/features/auth/model/auth.schema';
import { resolveAuthValidationKey } from '$/features/auth/utils/auth-validation.utils';
import { FormField } from '$/shared/components/FormField';

export function ForgotPasswordForm() {
  const { t } = useTranslation('auth');
  const { requestReset, isPending, isSuccess, submittedEmail, errorMessage } = useForgotPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues: { email: '' },
  });

  if (isSuccess) {
    return (
      <output className="block space-y-2 text-sm">
        <p className="font-medium text-ink">{t('forgotPassword.sentTitle')}</p>
        <p className="text-muted">{t('forgotPassword.sentBody', { email: submittedEmail })}</p>
      </output>
    );
  }

  const emailError = resolveAuthValidationKey(errors.email?.message);

  return (
    <form
      className="flex flex-col gap-4"
      noValidate
      onSubmit={(event) => void handleSubmit((data) => requestReset(data.email))(event)}
    >
      <FormField
        {...register('email')}
        autoComplete="email"
        error={emailError ? t(emailError) : undefined}
        label={t('fields.email')}
        type="email"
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
        {isPending ? t('forgotPassword.submitting') : t('forgotPassword.submit')}
      </button>
    </form>
  );
}

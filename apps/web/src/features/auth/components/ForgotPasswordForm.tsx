import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Button, Callout, FormField, Text } from '@monostack-kit/ui';

import { useForgotPassword } from '$/features/auth/hooks/useForgotPassword';
import { forgotPasswordFormSchema } from '$/features/auth/model/auth.schema';
import { resolveAuthValidationKey } from '$/features/auth/utils/auth-validation.utils';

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
      <output className="block space-y-2">
        <Text variant="label">{t('forgotPassword.sentTitle')}</Text>
        <Text tone="muted" variant="body">
          {t('forgotPassword.sentBody', { email: submittedEmail })}
        </Text>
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

      {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}

      <Button loading={isPending} type="submit">
        {isPending ? t('forgotPassword.submitting') : t('forgotPassword.submit')}
      </Button>
    </form>
  );
}

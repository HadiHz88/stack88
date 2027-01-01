import { useTranslation } from 'react-i18next';

import { Button, Callout, FormField, Text } from '@project-manager/ui';

import { useForgotPassword } from '$/features/auth/hooks/useForgotPassword';

export function ForgotPasswordForm() {
  const { t } = useTranslation('auth');
  const { register, onSubmit, fieldErrors, isPending, isSuccess, submittedEmail, errorMessage } =
    useForgotPassword();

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

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={(event) => void onSubmit(event)}>
      <FormField
        {...register('email')}
        autoComplete="email"
        error={fieldErrors.email}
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

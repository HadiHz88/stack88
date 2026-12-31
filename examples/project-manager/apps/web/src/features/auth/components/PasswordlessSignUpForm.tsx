import { useTranslation } from 'react-i18next';

import { Button, Callout, FormField } from '@project-manager/ui';

import { EmailCodeVerifyForm } from '$/features/auth/components/EmailCodeVerifyForm';
import { MagicLinkSent } from '$/features/auth/components/MagicLinkSent';
import { usePasswordlessSignUp } from '$/features/auth/hooks/usePasswordlessSignUp';

type Props = {
  redirect: string | undefined;
  method: 'email-code' | 'magic-link';
};

export function PasswordlessSignUpForm({ redirect, method }: Props) {
  const { t } = useTranslation('auth');
  const { register, onSubmit, fieldErrors, isPending, sent, errorMessage, changeEmail } =
    usePasswordlessSignUp(redirect, method);

  if (sent !== null) {
    return method === 'email-code' ? (
      <EmailCodeVerifyForm
        email={sent.email}
        name={sent.name}
        onChangeEmail={changeEmail}
        redirect={redirect}
      />
    ) : (
      <MagicLinkSent email={sent.email} onChangeEmail={changeEmail} />
    );
  }

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={(event) => void onSubmit(event)}>
      <FormField
        {...register('name')}
        autoComplete="name"
        error={fieldErrors.name}
        label={t('fields.name')}
      />
      <FormField
        {...register('email')}
        autoComplete="email"
        error={fieldErrors.email}
        label={t('fields.email')}
        type="email"
      />

      {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}

      <Button loading={isPending} type="submit">
        {isPending ? t('signInCode.sending') : t('signUp.continue')}
      </Button>
    </form>
  );
}

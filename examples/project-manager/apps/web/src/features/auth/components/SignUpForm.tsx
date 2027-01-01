import { useTranslation } from 'react-i18next';

import { Button, Callout, FormField, PasswordField } from '@project-manager/ui';

import { useSignUp } from '$/features/auth/hooks/useSignUp';

type Props = {
  redirect: string | undefined;
};

export function SignUpForm({ redirect }: Props) {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation();
  const { register, onSubmit, fieldErrors, isPending, errorMessage } = useSignUp(redirect);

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
      <PasswordField
        {...register('password')}
        autoComplete="new-password"
        error={fieldErrors.password}
        label={t('fields.password')}
        revealLabel={tCommon('showPassword')}
      />

      {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}

      <Button loading={isPending} type="submit">
        {isPending ? t('signUp.submitting') : t('signUp.submit')}
      </Button>
    </form>
  );
}

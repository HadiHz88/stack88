import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Button, Callout, FormField, linkVariants, PasswordField } from '@project-manager/ui';

import { useSignIn } from '$/features/auth/hooks/useSignIn';

type Props = {
  redirect: string | undefined;
};

export function SignInForm({ redirect }: Props) {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation();
  const { register, onSubmit, fieldErrors, isPending, errorMessage } = useSignIn(redirect);

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={(event) => void onSubmit(event)}>
      <FormField
        {...register('email')}
        autoComplete="email"
        error={fieldErrors.email}
        label={t('fields.email')}
        type="email"
      />
      <div className="space-y-1.5">
        <PasswordField
          {...register('password')}
          autoComplete="current-password"
          error={fieldErrors.password}
          label={t('fields.password')}
          revealLabel={tCommon('showPassword')}
        />
        <div className="text-end">
          <Link className={linkVariants({ size: 'sm' })} to="/forgot-password">
            {t('signIn.forgotPassword')}
          </Link>
        </div>
      </div>

      {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}

      <Button loading={isPending} type="submit">
        {isPending ? t('signIn.submitting') : t('signIn.submit')}
      </Button>
    </form>
  );
}

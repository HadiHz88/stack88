import { useTranslation } from 'react-i18next';

import { Button, Callout, Card, FormField } from '@monostack-kit/ui';

import { useUpdateProfile } from '$/features/auth/hooks/useUpdateProfile';

export function UpdateProfileForm() {
  const { t } = useTranslation('auth');
  const { email, register, onSubmit, fieldErrors, isPending, errorMessage } = useUpdateProfile();

  return (
    <Card title={t('account.profile.title')}>
      <form className="flex flex-col gap-4" noValidate onSubmit={(event) => void onSubmit(event)}>
        <FormField disabled label={t('fields.email')} type="email" value={email} />
        <FormField
          {...register('name')}
          autoComplete="name"
          error={fieldErrors.name}
          label={t('fields.name')}
        />

        {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}

        <div className="flex justify-end">
          <Button loading={isPending} type="submit">
            {isPending ? t('account.profile.submitting') : t('account.profile.submit')}
          </Button>
        </div>
      </form>
    </Card>
  );
}

import { useTranslation } from 'react-i18next';

import { Button, Callout, Card, FormField } from '@monostack-kit/ui';

import { useUpdateProfile } from '$/features/auth/hooks/useUpdateProfile';

export function UpdateProfileForm() {
  const { t } = useTranslation('auth');
  const { email, register, onSubmit, fieldErrors, isPending, errorMessage } = useUpdateProfile();

  return (
    <Card padding="none" render={<form noValidate onSubmit={(event) => void onSubmit(event)} />}>
      <div className="flex flex-col gap-4 p-6">
        <FormField disabled label={t('fields.email')} type="email" value={email} />
        <FormField
          {...register('name')}
          autoComplete="name"
          error={fieldErrors.name}
          label={t('fields.name')}
        />

        {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}
      </div>
      <div className="flex justify-end border-t border-line px-6 py-3">
        <Button loading={isPending} type="submit">
          {isPending ? t('account.profile.submitting') : t('account.profile.submit')}
        </Button>
      </div>
    </Card>
  );
}

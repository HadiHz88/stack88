import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Button, Callout, Card, FormField } from '@monostack-kit/ui';

import { useUpdateProfile } from '$/features/auth/hooks/useUpdateProfile';
import { updateProfileFormSchema } from '$/features/auth/model/auth.schema';
import type { UpdateProfileInput } from '$/features/auth/model/auth.types';
import { resolveAuthValidationKey } from '$/features/auth/utils/auth-validation.utils';

type Props = {
  initialName: string;
  email: string;
  onUpdated?: () => void;
};

export function UpdateProfileForm({ initialName, email, onUpdated }: Props) {
  const { t } = useTranslation('auth');
  const { updateProfile, isPending, isSuccess, errorMessage } = useUpdateProfile(onUpdated);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileFormSchema),
    defaultValues: { name: initialName },
  });

  const nameError = resolveAuthValidationKey(errors.name?.message);

  return (
    <Card title={t('account.profile.title')}>
      <form
        className="flex flex-col gap-4"
        noValidate
        onSubmit={(event) => void handleSubmit((data) => updateProfile(data))(event)}
      >
        <FormField disabled label={t('fields.email')} type="email" value={email} />
        <FormField
          {...register('name')}
          autoComplete="name"
          error={nameError ? t(nameError) : undefined}
          label={t('fields.name')}
        />

        {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}
        {isSuccess && errorMessage === null ? (
          <Callout variant="success">{t('account.profile.saved')}</Callout>
        ) : null}

        <div className="flex justify-end">
          <Button loading={isPending} type="submit">
            {isPending ? t('account.profile.submitting') : t('account.profile.submit')}
          </Button>
        </div>
      </form>
    </Card>
  );
}

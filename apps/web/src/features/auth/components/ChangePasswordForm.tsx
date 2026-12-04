import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Button, Callout, Card, FormField } from '@monostack-kit/ui';

import { useChangePassword } from '$/features/auth/hooks/useChangePassword';
import { changePasswordFormSchema } from '$/features/auth/model/auth.schema';
import type { ChangePasswordInput } from '$/features/auth/model/auth.types';
import { resolveAuthValidationKey } from '$/features/auth/utils/auth-validation.utils';

export function ChangePasswordForm() {
  const { t } = useTranslation('auth');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: { currentPassword: '', newPassword: '' },
  });

  const { changePassword, isPending, isSuccess, errorMessage } = useChangePassword(() => {
    reset();
  });

  const currentPasswordError = resolveAuthValidationKey(errors.currentPassword?.message);
  const newPasswordError = resolveAuthValidationKey(errors.newPassword?.message);

  return (
    <Card title={t('account.password.title')}>
      <form
        className="flex flex-col gap-4"
        noValidate
        onSubmit={(event) => void handleSubmit((data) => changePassword(data))(event)}
      >
        <FormField
          {...register('currentPassword')}
          autoComplete="current-password"
          error={currentPasswordError ? t(currentPasswordError) : undefined}
          label={t('fields.currentPassword')}
          type="password"
        />
        <FormField
          {...register('newPassword')}
          autoComplete="new-password"
          error={newPasswordError ? t(newPasswordError) : undefined}
          label={t('fields.newPassword')}
          type="password"
        />

        {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}
        {isSuccess && errorMessage === null ? (
          <Callout variant="success">{t('account.password.saved')}</Callout>
        ) : null}

        <div className="flex justify-end">
          <Button loading={isPending} type="submit">
            {isPending ? t('account.password.submitting') : t('account.password.submit')}
          </Button>
        </div>
      </form>
    </Card>
  );
}

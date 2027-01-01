import { useTranslation } from 'react-i18next';

import { Button, Callout, DialogActions, DialogClose, PasswordField } from '@project-manager/ui';

import type { usePasswordConfirm } from '$/features/auth/hooks/usePasswordConfirm';

type Props = {
  confirmation: Pick<
    ReturnType<typeof usePasswordConfirm>,
    'register' | 'onSubmit' | 'fieldErrors' | 'isPending' | 'errorMessage'
  >;
  submitLabel: string;
  tone?: 'primary' | 'danger';
};

export function PasswordConfirmForm({ confirmation, submitLabel, tone = 'primary' }: Props) {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation();
  const { register, onSubmit, fieldErrors, isPending, errorMessage } = confirmation;

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={(event) => void onSubmit(event)}>
      <PasswordField
        {...register('password')}
        autoComplete="current-password"
        error={fieldErrors.password}
        label={t('fields.password')}
        revealLabel={tCommon('showPassword')}
      />

      {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}

      <DialogActions>
        <DialogClose disabled={isPending}>{tCommon('cancel')}</DialogClose>
        <Button loading={isPending} type="submit" variant={tone}>
          {submitLabel}
        </Button>
      </DialogActions>
    </form>
  );
}

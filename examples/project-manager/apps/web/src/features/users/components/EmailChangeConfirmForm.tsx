import { FormProvider } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Button, Callout, DialogActions } from '@project-manager/ui';

import { EmailedCodeField } from '$/features/users/components/EmailedCodeField';
import { useEmailChangeConfirm } from '$/features/users/hooks/useEmailChangeConfirm';

type Props = {
  newEmail: string;
  onBack: () => void;
  onChanged: () => void;
};

export function EmailChangeConfirmForm({ newEmail, onBack, onChanged }: Props) {
  const { t } = useTranslation('users');
  const vm = useEmailChangeConfirm(newEmail, onChanged);

  return (
    <FormProvider {...vm.form}>
      <form
        className="flex flex-col gap-4"
        noValidate
        onSubmit={(event) => void vm.onSubmit(event)}
      >
        <Callout>{t('email.codeSent', { email: newEmail })}</Callout>
        <EmailedCodeField autoSubmit readOnly={vm.isPending} />

        {vm.errorMessage === null ? null : <Callout variant="danger">{vm.errorMessage}</Callout>}

        <DialogActions>
          <Button disabled={vm.isPending} onClick={onBack} variant="outline">
            {t('email.back')}
          </Button>
          <Button loading={vm.isPending} type="submit">
            {t('email.confirm')}
          </Button>
        </DialogActions>
      </form>
    </FormProvider>
  );
}

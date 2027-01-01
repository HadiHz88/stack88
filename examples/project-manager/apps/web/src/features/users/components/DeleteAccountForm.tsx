import { FormProvider } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Button, Callout, DialogActions, DialogClose } from '@project-manager/ui';

import { IdentityProofFields } from '$/features/users/components/IdentityProofFields';
import { useDeleteAccount } from '$/features/users/hooks/useDeleteAccount';
import type { IdentityFormProps } from '$/features/users/model/identity.types';

export function DeleteAccountForm({ requirement }: IdentityFormProps) {
  const { t } = useTranslation('users');
  const { t: tCommon } = useTranslation();
  const vm = useDeleteAccount(requirement);

  return (
    <FormProvider {...vm.form}>
      <form
        className="flex flex-col gap-4"
        noValidate
        onSubmit={(event) => void vm.onSubmit(event)}
      >
        <IdentityProofFields requirement={requirement} />

        {vm.errorMessage === null ? null : <Callout variant="danger">{vm.errorMessage}</Callout>}

        <DialogActions>
          <DialogClose disabled={vm.isPending}>{tCommon('cancel')}</DialogClose>
          <Button loading={vm.isPending} type="submit" variant="danger">
            {t('delete.confirm')}
          </Button>
        </DialogActions>
      </form>
    </FormProvider>
  );
}

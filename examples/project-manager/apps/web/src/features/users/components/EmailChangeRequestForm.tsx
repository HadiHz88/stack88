import { FormProvider } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Button, Callout, DialogActions, DialogClose, FormField } from '@project-manager/ui';

import { IdentityProofFields } from '$/features/users/components/IdentityProofFields';
import { useEmailChangeRequest } from '$/features/users/hooks/useEmailChangeRequest';
import type { IdentityFormProps } from '$/features/users/model/identity.types';

type Props = IdentityFormProps & {
  onSent: (newEmail: string) => void;
};

export function EmailChangeRequestForm({ requirement, onSent }: Props) {
  const { t } = useTranslation('users');
  const { t: tCommon } = useTranslation();
  const vm = useEmailChangeRequest(requirement, onSent);

  return (
    <FormProvider {...vm.form}>
      <form
        className="flex flex-col gap-4"
        noValidate
        onSubmit={(event) => void vm.onSubmit(event)}
      >
        <FormField
          {...vm.form.register('newEmail')}
          autoComplete="email"
          error={vm.newEmailError}
          label={t('email.newEmail')}
          type="email"
        />
        <IdentityProofFields requirement={requirement} />

        {vm.errorMessage === null ? null : <Callout variant="danger">{vm.errorMessage}</Callout>}

        <DialogActions>
          <DialogClose disabled={vm.isPending}>{tCommon('cancel')}</DialogClose>
          <Button loading={vm.isPending} type="submit">
            {t('email.continue')}
          </Button>
        </DialogActions>
      </form>
    </FormProvider>
  );
}

import { useTranslation } from 'react-i18next';

import {
  Button,
  Callout,
  Dialog,
  DialogActions,
  DialogClose,
  FormField,
} from '@project-manager/ui';

import type { usePasskeyAdd } from '$/features/auth/hooks/usePasskeyAdd';

type Props = {
  vm: ReturnType<typeof usePasskeyAdd>;
};

export function AddPasskeyDialog({ vm }: Props) {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation();

  return (
    <Dialog
      description={t('account.passkeys.nameBody')}
      onOpenChange={vm.onOpenChange}
      open={vm.isOpen}
      title={t('account.passkeys.nameTitle')}
    >
      <form
        className="flex flex-col gap-4"
        noValidate
        onSubmit={(event) => void vm.onSubmit(event)}
      >
        <FormField
          {...vm.register('name')}
          autoComplete="off"
          label={t('fields.passkeyName')}
          placeholder={t('account.passkeys.namePlaceholder')}
        />

        {vm.errorMessage === null ? null : <Callout variant="danger">{vm.errorMessage}</Callout>}

        <DialogActions>
          <DialogClose disabled={vm.isPending}>{tCommon('cancel')}</DialogClose>
          <Button loading={vm.isPending} type="submit">
            {vm.isPending ? t('account.passkeys.adding') : t('account.passkeys.add')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

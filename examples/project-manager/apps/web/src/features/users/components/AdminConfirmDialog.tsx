import { useTranslation } from 'react-i18next';

import { ConfirmDialog } from '@project-manager/ui';

import type { AdminConfirmation } from '$/features/users/model/admin-users.types';
import { ADMIN_CONFIRMATION_COPY } from '$/features/users/model/users.constants';

type Props = {
  confirmation: AdminConfirmation | null;
  open: boolean;
  loading: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

export function AdminConfirmDialog({
  confirmation,
  open,
  loading,
  onOpenChange,
  onConfirm,
}: Props) {
  const { t } = useTranslation('users');
  const { t: tCommon } = useTranslation();
  const copy = ADMIN_CONFIRMATION_COPY[confirmation?.kind ?? 'ban'];

  return (
    <ConfirmDialog
      cancelLabel={tCommon('cancel')}
      confirmLabel={t(copy.confirm)}
      description={t(copy.body)}
      loading={loading}
      onConfirm={onConfirm}
      onOpenChange={onOpenChange}
      open={open}
      title={t(copy.title, { name: confirmation?.user.name ?? '' })}
      tone={copy.tone}
    />
  );
}

import { useTranslation } from 'react-i18next';

import { ConfirmDialog } from '@project-manager/ui';

type Props = {
  open: boolean;
  loading: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

export function RevokeOtherSessionsDialog({ open, loading, onOpenChange, onConfirm }: Props) {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation();

  return (
    <ConfirmDialog
      cancelLabel={tCommon('cancel')}
      confirmLabel={
        loading ? t('account.sessions.revokingOthers') : t('account.sessions.revokeOthersConfirm')
      }
      description={t('account.sessions.revokeOthersBody')}
      loading={loading}
      onConfirm={onConfirm}
      onOpenChange={onOpenChange}
      open={open}
      title={t('account.sessions.revokeOthersTitle')}
      tone="danger"
    />
  );
}

import { useTranslation } from 'react-i18next';

import { ConfirmDialog } from '@stack88/ui';

type Props = {
  open: boolean;
  count: number;
  loading: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

export function AdminBulkBanDialog({ open, count, loading, onOpenChange, onConfirm }: Props) {
  const { t } = useTranslation('users');
  const { t: tCommon } = useTranslation();

  return (
    <ConfirmDialog
      cancelLabel={tCommon('cancel')}
      confirmLabel={t('admin.bulk.banConfirm')}
      description={t('admin.bulk.banBody')}
      loading={loading}
      onConfirm={onConfirm}
      onOpenChange={onOpenChange}
      open={open}
      title={t('admin.bulk.banTitle', { count })}
      tone="danger"
    />
  );
}

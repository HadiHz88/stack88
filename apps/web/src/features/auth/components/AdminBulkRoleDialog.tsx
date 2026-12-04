import { useTranslation } from 'react-i18next';

import {
  Button,
  Dialog,
  DialogActions,
  DialogClose,
  RadioCard,
  RadioGroup,
} from '@monostack-kit/ui';

import { ADMIN_ROLE, DEFAULT_USER_ROLE } from '$/features/auth/model/auth.constants';
import type { AdminUserRole } from '$/features/auth/model/auth.types';
import { parseRoleFilter } from '$/features/auth/utils/admin-users.utils';

type Props = {
  open: boolean;
  count: number;
  role: AdminUserRole;
  loading: boolean;
  onOpenChange: (open: boolean) => void;
  onRoleChange: (role: AdminUserRole) => void;
  onSubmit: () => void;
};

export function AdminBulkRoleDialog({
  open,
  count,
  role,
  loading,
  onOpenChange,
  onRoleChange,
  onSubmit,
}: Props) {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation();

  return (
    <Dialog
      description={t('admin.bulk.roleBody')}
      onOpenChange={onOpenChange}
      open={open}
      title={t('admin.bulk.roleTitle', { count })}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <RadioGroup
          aria-label={t('admin.bulk.roleLabel')}
          disabled={loading}
          onValueChange={(value) => onRoleChange(parseRoleFilter(value) ?? DEFAULT_USER_ROLE)}
          value={role}
        >
          <RadioCard
            description={t('admin.bulk.adminDescription')}
            label={t('admin.roles.admin')}
            value={ADMIN_ROLE}
          />
          <RadioCard
            description={t('admin.bulk.userDescription')}
            label={t('admin.roles.user')}
            value={DEFAULT_USER_ROLE}
          />
        </RadioGroup>
        <DialogActions>
          <DialogClose disabled={loading}>{tCommon('cancel')}</DialogClose>
          <Button loading={loading} type="submit">
            {t('admin.bulk.roleSave')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

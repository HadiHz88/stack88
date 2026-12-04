import { useTranslation } from 'react-i18next';

import { Button } from '@monostack-kit/ui';
import { ProhibitIcon, UserSwitchIcon } from '@monostack-kit/ui/icons';

import type { AdminUser } from '$/features/auth/model/auth.types';

type Props = {
  users: readonly AdminUser[];
  onChangeRole: (users: readonly AdminUser[]) => void;
  onBan: (users: readonly AdminUser[]) => void;
};

export function AdminBulkActions({ users, onChangeRole, onBan }: Props) {
  const { t } = useTranslation('auth');
  const bannable = users.filter((user) => !user.banned);

  return (
    <>
      <Button onClick={() => onChangeRole(users)} size="sm" variant="outline">
        <UserSwitchIcon aria-hidden="true" className="size-4" />
        {t('admin.bulk.changeRole')}
      </Button>
      <Button
        disabled={bannable.length === 0}
        onClick={() => onBan(bannable)}
        size="sm"
        variant="outline"
      >
        <ProhibitIcon aria-hidden="true" className="size-4 text-danger" />
        {t('admin.bulk.ban')}
      </Button>
    </>
  );
}

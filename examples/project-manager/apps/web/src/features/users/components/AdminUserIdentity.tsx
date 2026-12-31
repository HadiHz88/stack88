import { useTranslation } from 'react-i18next';

import { Avatar, Badge, Text } from '@project-manager/ui';

import type { AdminUser } from '$/features/users/model/admin-users.types';

type Props = {
  user: AdminUser;
  isCurrentUser: boolean;
};

export function AdminUserIdentity({ user, isCurrentUser }: Props) {
  const { t } = useTranslation('users');

  return (
    <div className="flex items-center gap-3">
      <Avatar name={user.name} src={user.image} />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <Text className="truncate" variant="label">
            {user.name}
          </Text>
          {isCurrentUser ? <Badge variant="neutral">{t('admin.you')}</Badge> : null}
          {user.banned === true ? <Badge variant="danger">{t('admin.banned')}</Badge> : null}
        </div>
        <Text className="truncate rtl:text-right" dir="ltr" variant="caption">
          {user.email}
        </Text>
      </div>
    </div>
  );
}

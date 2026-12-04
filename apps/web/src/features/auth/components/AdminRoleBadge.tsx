import { useTranslation } from 'react-i18next';

import { Badge } from '@monostack-kit/ui';

import { ADMIN_ROLE } from '$/features/auth/model/auth.constants';

type Props = {
  role: string | null | undefined;
};

export function AdminRoleBadge({ role }: Props) {
  const { t } = useTranslation('auth');
  const isAdmin = role === ADMIN_ROLE;

  return (
    <Badge variant={isAdmin ? 'accent' : 'neutral'}>
      {isAdmin ? t('admin.roles.admin') : t('admin.roles.user')}
    </Badge>
  );
}

import { useTranslation } from 'react-i18next';

import { ADMIN_ROLE } from '@stack88/schemas';
import { Badge } from '@stack88/ui';

type Props = {
  role: string | null | undefined;
};

export function AdminRoleBadge({ role }: Props) {
  const { t } = useTranslation('users');
  const isAdmin = role === ADMIN_ROLE;

  return (
    <Badge variant={isAdmin ? 'accent' : 'neutral'}>
      {isAdmin ? t('admin.roles.admin') : t('admin.roles.user')}
    </Badge>
  );
}

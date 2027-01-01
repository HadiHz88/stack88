import { useTranslation } from 'react-i18next';

import { ADMIN_ROLE } from '@project-manager/schemas';
import { Badge } from '@project-manager/ui';

type Props = {
  role: string | null | undefined;
};

export function UserRoleBadge({ role }: Props) {
  const { t } = useTranslation('users');
  const isAdmin = role === ADMIN_ROLE;

  return (
    <Badge variant={isAdmin ? 'accent' : 'neutral'}>
      {isAdmin ? t('admin.roles.admin') : t('admin.roles.user')}
    </Badge>
  );
}

import { useTranslation } from 'react-i18next';

import { ADMIN_ROLE, DEFAULT_USER_ROLE } from '@project-manager/schemas';
import { FilterMenu } from '@project-manager/ui';

import type { AdminUserRole } from '$/features/users/model/admin-users.types';
import { parseRoleFilter } from '$/features/users/utils/admin-users.utils';

type Props = {
  value: AdminUserRole | undefined;
  onChange: (role: AdminUserRole | undefined) => void;
};

export function AdminRoleFilter({ value, onChange }: Props) {
  const { t } = useTranslation('users');
  const { t: tCommon } = useTranslation();

  return (
    <FilterMenu
      allLabel={tCommon('table.filterAll')}
      label={t('admin.columns.role')}
      onValueChange={(next) => onChange(parseRoleFilter(next))}
      options={[
        { value: ADMIN_ROLE, label: t('admin.roles.admin') },
        { value: DEFAULT_USER_ROLE, label: t('admin.roles.user') },
      ]}
      value={value ?? ''}
    />
  );
}

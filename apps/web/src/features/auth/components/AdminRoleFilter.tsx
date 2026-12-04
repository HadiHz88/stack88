import { useTranslation } from 'react-i18next';

import { FilterMenu } from '@monostack-kit/ui';

import { ADMIN_ROLE, DEFAULT_USER_ROLE } from '$/features/auth/model/auth.constants';
import type { AdminUserRole } from '$/features/auth/model/auth.types';
import { parseRoleFilter } from '$/features/auth/utils/admin-users.utils';

type Props = {
  value: AdminUserRole | undefined;
  onChange: (role: AdminUserRole | undefined) => void;
};

export function AdminRoleFilter({ value, onChange }: Props) {
  const { t } = useTranslation('auth');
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

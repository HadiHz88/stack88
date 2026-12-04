import { useTranslation } from 'react-i18next';

import { Button, Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from '@monostack-kit/ui';
import {
  ArrowCounterClockwiseIcon,
  DotsThreeIcon,
  ProhibitIcon,
  ShieldCheckIcon,
  ShieldSlashIcon,
} from '@monostack-kit/ui/icons';

import { ADMIN_ROLE } from '$/features/auth/model/auth.constants';
import type { AdminUser } from '$/features/auth/model/auth.types';

type Props = {
  user: AdminUser;
  isBusy: boolean;
  onToggleRole: (user: AdminUser) => void;
  onToggleBan: (user: AdminUser) => void;
};

export function AdminUserActions({ user, isBusy, onToggleRole, onToggleBan }: Props) {
  const { t } = useTranslation('auth');
  const isAdmin = user.role === ADMIN_ROLE;

  return (
    <Menu>
      <MenuTrigger
        aria-label={t('admin.actionsFor', { name: user.name })}
        disabled={isBusy}
        render={<Button className="size-8 px-0" size="sm" variant="ghost" />}
      >
        <DotsThreeIcon aria-hidden="true" className="size-5" weight="bold" />
      </MenuTrigger>
      <MenuContent>
        <MenuItem onClick={() => onToggleRole(user)}>
          {isAdmin ? (
            <ShieldSlashIcon aria-hidden="true" />
          ) : (
            <ShieldCheckIcon aria-hidden="true" />
          )}
          {isAdmin ? t('admin.makeUser') : t('admin.makeAdmin')}
        </MenuItem>
        <MenuSeparator />
        {user.banned ? (
          <MenuItem onClick={() => onToggleBan(user)}>
            <ArrowCounterClockwiseIcon aria-hidden="true" />
            {t('admin.unban')}
          </MenuItem>
        ) : (
          <MenuItem onClick={() => onToggleBan(user)} tone="danger">
            <ProhibitIcon aria-hidden="true" />
            {t('admin.ban')}
          </MenuItem>
        )}
      </MenuContent>
    </Menu>
  );
}

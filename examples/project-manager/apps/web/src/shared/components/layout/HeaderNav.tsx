import { useTranslation } from 'react-i18next';

import { Badge, NavBar } from '@project-manager/ui';
import {
  GearSixIcon,
  HouseIcon,
  KanbanIcon,
  PaletteIcon,
  ShieldCheckIcon,
} from '@project-manager/ui/icons';

import { env } from '$/lib/env';
import { HeaderNavLink } from '$/shared/components/layout/HeaderNavLink';

type Props = {
  isAdmin: boolean;
};

export function HeaderNav({ isAdmin }: Props) {
  const { t } = useTranslation();

  return (
    <NavBar label={t('mainNavigation')}>
      <HeaderNavLink exact icon={<HouseIcon aria-hidden="true" />} label={t('home')} to="/" />
      <HeaderNavLink
        icon={<KanbanIcon aria-hidden="true" />}
        label={t('title', { ns: 'projects' })}
        to="/projects"
      />
      <HeaderNavLink
        icon={<GearSixIcon aria-hidden="true" />}
        label={t('settings')}
        to="/settings"
      />
      {isAdmin ? (
        <HeaderNavLink
          icon={<ShieldCheckIcon aria-hidden="true" />}
          label={t('admin')}
          to="/admin"
        />
      ) : null}
      {env.isDev ? (
        <HeaderNavLink
          badge={<Badge className="max-sm:hidden">{t('devOnly')}</Badge>}
          icon={<PaletteIcon aria-hidden="true" />}
          label={t('design')}
          to="/ui"
        />
      ) : null}
    </NavBar>
  );
}

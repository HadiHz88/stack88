import { useTranslation } from 'react-i18next';

import { Badge } from '@stack88/ui';
import {
  ArticleIcon,
  GearSixIcon,
  HouseIcon,
  PaletteIcon,
  ShieldCheckIcon,
} from '@stack88/ui/icons';

import { env } from '$/lib/env';
import { HeaderNavLink } from '$/shared/components/layout/HeaderNavLink';

type Props = {
  isAdmin: boolean;
};

export function HeaderNav({ isAdmin }: Props) {
  const { t } = useTranslation();

  return (
    <nav aria-label={t('mainNavigation')} className="flex min-w-0 items-center gap-1">
      <HeaderNavLink exact icon={<HouseIcon aria-hidden="true" />} label={t('home')} to="/" />
      <HeaderNavLink icon={<ArticleIcon aria-hidden="true" />} label={t('posts')} to="/posts" />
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
    </nav>
  );
}

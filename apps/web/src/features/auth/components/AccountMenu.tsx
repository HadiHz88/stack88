import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { HAS_LOCALE_CHOICE, SUPPORTED_LOCALES } from '@stack88/i18n';
import {
  Avatar,
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuLinkItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from '@stack88/ui';
import {
  DesktopIcon,
  GearSixIcon,
  MoonIcon,
  SignOutIcon,
  SunIcon,
  TranslateIcon,
} from '@stack88/ui/icons';

import { AccountMenuIdentity } from '$/features/auth/components/AccountMenuIdentity';
import { useAccountMenu } from '$/features/auth/hooks/useAccountMenu';
import { localeEndonym } from '$/shared/utils/locale.utils';

export function AccountMenu() {
  const { t } = useTranslation();
  const { t: tAuth } = useTranslation('auth');
  const vm = useAccountMenu();

  return (
    <Menu>
      <MenuTrigger
        aria-label={t('accountMenu')}
        className="cursor-pointer rounded-full outline-2 outline-offset-2 outline-transparent transition-[outline-color] focus-visible:outline-ring data-popup-open:outline-line-strong"
      >
        <Avatar name={vm.user.name} src={vm.user.image} />
      </MenuTrigger>
      <MenuContent className="w-64">
        <AccountMenuIdentity email={vm.user.email} image={vm.user.image} name={vm.user.name} />
        <MenuSeparator />
        <MenuLinkItem render={<Link to="/settings" />}>
          <GearSixIcon aria-hidden="true" />
          {t('settings')}
        </MenuLinkItem>
        <MenuSeparator />
        <MenuGroup>
          <MenuGroupLabel>{t('theme.label')}</MenuGroupLabel>
          <MenuRadioGroup onValueChange={vm.changeThemeMode} value={vm.themeMode}>
            <MenuRadioItem icon={<SunIcon aria-hidden="true" />} value="light">
              {t('theme.light')}
            </MenuRadioItem>
            <MenuRadioItem icon={<MoonIcon aria-hidden="true" />} value="dark">
              {t('theme.dark')}
            </MenuRadioItem>
            <MenuRadioItem icon={<DesktopIcon aria-hidden="true" />} value="system">
              {t('theme.system')}
            </MenuRadioItem>
          </MenuRadioGroup>
        </MenuGroup>
        {HAS_LOCALE_CHOICE ? (
          <MenuGroup>
            <MenuGroupLabel>{t('language')}</MenuGroupLabel>
            <MenuRadioGroup onValueChange={vm.changeLocale} value={vm.locale}>
              {SUPPORTED_LOCALES.map((code) => (
                <MenuRadioItem
                  icon={<TranslateIcon aria-hidden="true" />}
                  key={code}
                  lang={code}
                  value={code}
                >
                  {localeEndonym(code)}
                </MenuRadioItem>
              ))}
            </MenuRadioGroup>
          </MenuGroup>
        ) : null}
        <MenuSeparator />
        <MenuItem disabled={vm.isSigningOut} onClick={vm.signOut} tone="danger">
          <SignOutIcon aria-hidden="true" />
          {vm.isSigningOut ? tAuth('signedIn.signingOut') : tAuth('signedIn.signOut')}
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Separator } from '@monostack-kit/ui';

import { LocaleSwitcher } from '$/shared/components/LocaleSwitcher';
import { ThemeToggle } from '$/shared/components/ThemeToggle';

export function Header() {
  const { t } = useTranslation();

  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link className="font-semibold tracking-tight" to="/">
          {t('appName')}
        </Link>
        <div className="flex items-center gap-3">
          <nav aria-label={t('appName')} className="flex items-center gap-4 text-sm text-muted">
            <Link activeOptions={{ exact: true }} activeProps={{ className: 'text-ink' }} to="/">
              {t('home')}
            </Link>
            <Link activeProps={{ className: 'text-ink' }} to="/settings">
              {t('settings')}
            </Link>
          </nav>
          <Separator orientation="vertical" />
          <ThemeToggle />
          <Separator orientation="vertical" />
          <LocaleSwitcher />
        </div>
      </div>
    </header>
  );
}

import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { LocaleSwitcher } from '../LocaleSwitcher';

export function Header() {
  const { t } = useTranslation();

  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link className="font-semibold tracking-tight" to="/">
          {t('appName')}
        </Link>
        <div className="flex items-center gap-4">
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-4 text-sm text-muted"
          >
            <Link activeOptions={{ exact: true }} activeProps={{ className: 'text-ink' }} to="/">
              {t('home')}
            </Link>
          </nav>
          <LocaleSwitcher />
        </div>
      </div>
    </header>
  );
}

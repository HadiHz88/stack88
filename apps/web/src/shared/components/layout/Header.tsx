import { Link } from '@tanstack/react-router';

import { useI18n } from '$/lib/i18n';

import { LocaleSwitcher } from '../LocaleSwitcher';

export function Header() {
  const { t } = useI18n();

  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link className="font-semibold tracking-tight" to="/">
          {t('common.appName')}
        </Link>
        <div className="flex items-center gap-4">
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-4 text-sm text-muted"
          >
            <Link activeOptions={{ exact: true }} activeProps={{ className: 'text-ink' }} to="/">
              {t('common.home')}
            </Link>
          </nav>
          <LocaleSwitcher />
        </div>
      </div>
    </header>
  );
}

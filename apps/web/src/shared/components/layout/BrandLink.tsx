import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { StackIcon } from '@monostack-kit/ui/icons';

export function BrandLink() {
  const { t } = useTranslation();

  return (
    <Link
      className="flex shrink-0 items-center gap-2.5 rounded-md outline-2 outline-offset-4 outline-transparent focus-visible:outline-ring"
      to="/"
    >
      <span className="grid size-8 place-items-center rounded-md bg-accent text-accent-ink shadow-ledge shadow-accent-strong">
        <StackIcon aria-hidden="true" className="size-4.5" weight="fill" />
      </span>
      <span className="font-display text-lg font-bold tracking-tight max-sm:sr-only">
        {t('appName')}
      </span>
    </Link>
  );
}

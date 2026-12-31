import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Text } from '@project-manager/ui';
import { StackIcon } from '@project-manager/ui/icons';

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
      <Text className="max-sm:sr-only" variant="brand">
        {t('appName')}
      </Text>
    </Link>
  );
}

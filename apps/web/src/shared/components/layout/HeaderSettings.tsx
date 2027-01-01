import { HAS_LOCALE_CHOICE } from '@stack88/i18n';
import { Separator } from '@stack88/ui';

import { LocaleSwitcher } from '$/shared/components/LocaleSwitcher';
import { ThemeToggle } from '$/shared/components/ThemeToggle';

export function HeaderSettings() {
  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <ThemeToggle />
      {HAS_LOCALE_CHOICE ? (
        <>
          <Separator className="max-sm:hidden" orientation="vertical" />
          <LocaleSwitcher />
        </>
      ) : null}
    </div>
  );
}

import { useTranslation } from 'react-i18next';

import { SUPPORTED_LOCALES } from '@monostack-kit/i18n';
import { Button, cn } from '@monostack-kit/ui';

import { getLocale, setLocale } from '$/lib/i18n/i18n';

export function LocaleSwitcher() {
  const { t } = useTranslation();
  const locale = getLocale();

  return (
    <fieldset aria-label={t('language')} className="inline-flex items-center gap-1 border-0 p-0">
      {SUPPORTED_LOCALES.map((code) => {
        const active = code === locale;

        return (
          <Button
            aria-pressed={active}
            className={cn('uppercase', active && 'bg-surface-subtle font-semibold text-ink')}
            key={code}
            onClick={() => void setLocale(code)}
            size="sm"
            variant="ghost"
          >
            {code}
          </Button>
        );
      })}
    </fieldset>
  );
}

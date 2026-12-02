import { useTranslation } from 'react-i18next';

import { SUPPORTED_LOCALES } from '@monostack-kit/i18n';

import { getLocale, setLocale } from '$/lib/i18n';

export function LocaleSwitcher() {
  const { t } = useTranslation();
  const locale = getLocale();

  return (
    <div aria-label={t('language')} className="inline-flex items-center gap-1" role="group">
      {SUPPORTED_LOCALES.map((code) => {
        const active = code === locale;

        return (
          <button
            aria-pressed={active}
            className={
              active
                ? 'rounded px-2 py-1 text-xs font-semibold text-ink uppercase'
                : 'rounded px-2 py-1 text-xs font-medium text-muted uppercase hover:text-ink'
            }
            key={code}
            onClick={() => void setLocale(code)}
            type="button"
          >
            {code}
          </button>
        );
      })}
    </div>
  );
}

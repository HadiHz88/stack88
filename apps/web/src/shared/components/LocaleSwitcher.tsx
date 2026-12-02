import { useI18n } from '$/lib/i18n';

export function LocaleSwitcher() {
  const { locale, locales, setLocale, t } = useI18n();

  return (
    <div aria-label={t('common.language')} className="inline-flex items-center gap-1" role="group">
      {locales.map((code) => {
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
            onClick={() => setLocale(code)}
            type="button"
          >
            {code}
          </button>
        );
      })}
    </div>
  );
}

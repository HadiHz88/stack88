import { useTranslation } from 'react-i18next';

import { THEME_MODES } from '$/shared/store/theme.constants';
import { useThemeStore } from '$/shared/store/theme.store';

export function ThemeToggle() {
  const { t } = useTranslation();
  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);

  return (
    <fieldset aria-label={t('theme.label')} className="inline-flex items-center gap-1 border-0 p-0">
      {THEME_MODES.map((candidate) => {
        const active = candidate === mode;

        return (
          <button
            aria-pressed={active}
            className={
              active
                ? 'rounded px-2 py-1 text-xs font-semibold text-ink'
                : 'rounded px-2 py-1 text-xs font-medium text-muted hover:text-ink'
            }
            key={candidate}
            onClick={() => setMode(candidate)}
            type="button"
          >
            {t(`theme.${candidate}`)}
          </button>
        );
      })}
    </fieldset>
  );
}

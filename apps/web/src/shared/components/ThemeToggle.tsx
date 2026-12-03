import { useTranslation } from 'react-i18next';

import { Button, cn } from '@monostack-kit/ui';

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
          <Button
            aria-pressed={active}
            className={cn(active && 'bg-surface-subtle font-semibold text-ink')}
            key={candidate}
            onClick={() => setMode(candidate)}
            size="sm"
            variant="ghost"
          >
            {t(`theme.${candidate}`)}
          </Button>
        );
      })}
    </fieldset>
  );
}

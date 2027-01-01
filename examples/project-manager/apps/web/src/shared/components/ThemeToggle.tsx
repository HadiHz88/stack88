import { useTranslation } from 'react-i18next';

import { SegmentedControl, SegmentedControlItem } from '@project-manager/ui';

import { THEME_MODES } from '$/shared/store/theme.constants';
import { useThemeStore } from '$/shared/store/theme.store';

export function ThemeToggle() {
  const { t } = useTranslation();
  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);

  return (
    <SegmentedControl aria-label={t('theme.label')} onValueChange={setMode} value={mode}>
      {THEME_MODES.map((candidate) => (
        <SegmentedControlItem key={candidate} value={candidate}>
          {t(`theme.${candidate}`)}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}

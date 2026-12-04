import { useTranslation } from 'react-i18next';

import { SUPPORTED_LOCALES } from '@stack88/i18n';
import { SegmentedControl, SegmentedControlItem } from '@stack88/ui';

import { setLocale } from '$/lib/i18n/i18n';
import { useLocale } from '$/shared/hooks/useLocale';

export function LocaleSwitcher() {
  const { t } = useTranslation();
  const locale = useLocale();

  return (
    <SegmentedControl
      aria-label={t('language')}
      onValueChange={(next) => void setLocale(next)}
      value={locale}
    >
      {SUPPORTED_LOCALES.map((code) => (
        <SegmentedControlItem className="uppercase" key={code} value={code}>
          {code}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}

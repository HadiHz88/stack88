import { useTranslation } from 'react-i18next';

import { SUPPORTED_LOCALES } from '@monostack-kit/i18n';
import { SegmentedControl, SegmentedControlItem } from '@monostack-kit/ui';

import { getLocale, setLocale } from '$/lib/i18n/i18n';

export function LocaleSwitcher() {
  const { t } = useTranslation();
  const locale = getLocale();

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

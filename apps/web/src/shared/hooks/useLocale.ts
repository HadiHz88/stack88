import { useSyncExternalStore } from 'react';

import type { Locale } from '@stack88/i18n';

import { getLocale, subscribeLocale } from '$/lib/i18n/i18n';

export function useLocale(): Locale {
  return useSyncExternalStore(subscribeLocale, getLocale, getLocale);
}

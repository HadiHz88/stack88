import type { Locale } from '@monostack-kit/i18n';
import enCommon from '@monostack-kit/i18n/locales/en/common.json' with { type: 'json' };
import enEmails from '@monostack-kit/i18n/locales/en/emails.json' with { type: 'json' };
import frCommon from '@monostack-kit/i18n/locales/fr/common.json' with { type: 'json' };
import frEmails from '@monostack-kit/i18n/locales/fr/emails.json' with { type: 'json' };

import type { AppTranslations } from './i18n.types.js';

export const APP_CATALOGS = {
  en: { common: enCommon, emails: enEmails },
  fr: { common: frCommon, emails: frEmails },
} satisfies Record<Locale, AppTranslations>;

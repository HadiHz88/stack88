import type { Locale } from '@project-manager/i18n';
import arCommon from '@project-manager/i18n/locales/ar/common.json' with { type: 'json' };
import arEmails from '@project-manager/i18n/locales/ar/emails.json' with { type: 'json' };
import arErrors from '@project-manager/i18n/locales/ar/errors.json' with { type: 'json' };
import enCommon from '@project-manager/i18n/locales/en/common.json' with { type: 'json' };
import enEmails from '@project-manager/i18n/locales/en/emails.json' with { type: 'json' };
import enErrors from '@project-manager/i18n/locales/en/errors.json' with { type: 'json' };
import frCommon from '@project-manager/i18n/locales/fr/common.json' with { type: 'json' };
import frEmails from '@project-manager/i18n/locales/fr/emails.json' with { type: 'json' };
import frErrors from '@project-manager/i18n/locales/fr/errors.json' with { type: 'json' };

import type { AppCatalogSource } from './i18n.types.js';

export const APP_CATALOGS = {
  en: { common: enCommon, emails: enEmails, errors: enErrors },
  fr: { common: frCommon, emails: frEmails, errors: frErrors },
  ar: { common: arCommon, emails: arEmails, errors: arErrors },
} satisfies Record<Locale, AppCatalogSource>;

export const PLURAL_KEY_PATTERN = /^(?<base>.+)_(?<category>zero|one|two|few|many|other)$/;

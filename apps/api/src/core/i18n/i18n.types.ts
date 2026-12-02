import type enCommon from '@monostack-kit/i18n/locales/en/common.json';
import type enEmails from '@monostack-kit/i18n/locales/en/emails.json';

export type AppTranslations = {
  common: typeof enCommon;
  emails: typeof enEmails;
};

declare module '@nestjs/i18n' {
  // Declaration merging requires `interface` for `@nestjs/i18n`'s module augmentation.
  // oxlint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface I18nTypes {
    translations: AppTranslations;
  }
}

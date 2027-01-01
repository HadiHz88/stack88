import type enCommon from '@project-manager/i18n/locales/en/common.json';
import type enEmails from '@project-manager/i18n/locales/en/emails.json';
import type enErrors from '@project-manager/i18n/locales/en/errors.json';

export type AppCatalogSource = {
  common: typeof enCommon;
  emails: typeof enEmails;
  errors: typeof enErrors;
};

type PluralCategory = 'zero' | 'one' | 'two' | 'few' | 'many' | 'other';

type PluralForms = { other: string } & Partial<Record<Exclude<PluralCategory, 'other'>, string>>;

type PluralBase<K extends string> = {
  [C in PluralCategory]: K extends `${infer Base}_${C}` ? Base : never;
}[PluralCategory];

type FoldPluralKeys<T> = {
  [K in keyof T & string as [PluralBase<K>] extends [never] ? K : PluralBase<K>]: [
    PluralBase<K>,
  ] extends [never]
    ? T[K] extends string
      ? string
      : FoldPluralKeys<T[K]>
    : PluralForms;
};

type AppTranslations = FoldPluralKeys<AppCatalogSource>;

declare module '@nestjs/i18n' {
  // Declaration merging requires `interface` for `@nestjs/i18n`'s module augmentation.
  // oxlint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface I18nTypes {
    translations: AppTranslations;
  }
}

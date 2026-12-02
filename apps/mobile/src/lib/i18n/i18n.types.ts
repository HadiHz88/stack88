import type { I18N_DEFAULT_NS, I18N_RESOURCES } from './i18n.constants';

export type MobileI18nNamespace = typeof I18N_DEFAULT_NS;

declare module 'i18next' {
  // Declaration merging requires `interface` for i18next module augmentation.
  // oxlint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface CustomTypeOptions {
    defaultNS: MobileI18nNamespace;
    resources: (typeof I18N_RESOURCES)['en'];
  }
}

import { LOCALES_DIR, SOURCE_LOCALE } from './web-feature.constants.js';
import type { WebFeatureInput } from './web-feature.types.js';

export function webFeatureNextSteps(
  { name }: WebFeatureInput,
  locales: readonly string[],
): readonly string[] {
  return [
    ...locales
      .filter((locale) => locale !== SOURCE_LOCALE)
      .map((locale) => `translate "title" in ${LOCALES_DIR}/${locale}/${name}.json`),
    'pnpm check',
  ];
}

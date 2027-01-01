import { LOCALES_DIR, SOURCE_LOCALE } from './web-feature.constants.js';
import type { WebFeatureInput } from './web-feature.types.js';

export function webFeatureNextSteps(
  scope: string,
  { name }: WebFeatureInput,
  locales: readonly string[],
): readonly string[] {
  return [
    ...locales
      .filter((locale) => locale !== SOURCE_LOCALE)
      .map((locale) => `translate "title" in ${LOCALES_DIR}/${locale}/${name}.json`),
    // Lint and typecheck read the route tree, which only a build or a dev server rewrites.
    `pnpm --filter ${scope}/web... build`,
    'pnpm check',
  ];
}

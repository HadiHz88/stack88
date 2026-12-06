import { getEntry } from 'astro:content';

import type { Locale } from '~/i18n/i18n.types';

export async function getLegalPage(slug: string, locale: Locale) {
  const entry = await getEntry('legal', `${locale}/${slug}`);
  if (!entry) {
    throw new Error(`Missing src/content/legal/${locale}/${slug}.md`);
  }
  return entry;
}

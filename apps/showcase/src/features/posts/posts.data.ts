import { getCollection } from 'astro:content';

import type { Locale } from '$/i18n/i18n.types';
import { byLocale, toSlug } from '$/lib/content.utils';

import type { PostEntry } from './posts.types';

export async function getPosts(locale: Locale): Promise<PostEntry[]> {
  const entries = await getCollection('posts', byLocale(locale));
  return entries.toSorted((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

export const getPostSlug = (entry: PostEntry) => toSlug(entry.id);

export async function getPostPaths(locale: Locale) {
  const posts = await getPosts(locale);
  return posts.map((post) => ({ params: { slug: getPostSlug(post) }, props: { post } }));
}

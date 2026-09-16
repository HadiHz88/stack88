import { getCollection } from 'astro:content';

import type { Locale } from '$/i18n/config';
import { byLocale, toSlug } from '$/lib/content';

import type { PostEntry } from './types';

export async function getPosts(locale: Locale): Promise<PostEntry[]> {
  const entries = await getCollection('posts', byLocale(locale));
  return entries.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

export const getPostSlug = (entry: PostEntry) => toSlug(entry.id);

export async function getPostPaths(locale: Locale) {
  const posts = await getPosts(locale);
  return posts.map((post) => ({ params: { slug: getPostSlug(post) }, props: { post } }));
}

import type { APIRoute } from 'astro';

import { renderLlmsFull } from '~/features/docs/docs-text.utils';
import { getDocs, getUiPages } from '~/features/docs/docs.data';
import { getLesson } from '~/features/docs/lesson.data';
import { getComponentText, getUiExamplesText } from '~/features/ui-examples/ui-examples.data';
import { getMessages } from '~/i18n/messages.utils';
import { env } from '~/lib/env';

const t = getMessages('en');

export const GET: APIRoute = async () => {
  const site = { name: t['common:brand'](), summary: t['home:seo.description']() };
  const docs = (await getDocs()).map((page) => ({ ...page, extra: undefined }));
  const ui = (await getUiPages()).map(({ component, ...page }) => ({
    ...page,
    extra: [getUiExamplesText(page.id), component && getComponentText(component)]
      .filter(Boolean)
      .join('\n\n'),
  }));
  const pages = await Promise.all(
    [...docs, ...ui].map(async ({ entry, lesson, ...page }) => ({
      ...page,
      body: entry.body ?? '',
      lesson: lesson && (await getLesson(lesson)),
    })),
  );
  return new Response(renderLlmsFull(site, pages, env.NPM_CREATE_AVAILABLE), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};

import type { APIRoute } from 'astro';

import { renderLlmsFull } from '~/features/docs/docs-text.utils';
import { getDocs } from '~/features/docs/docs.data';
import { getLesson } from '~/features/docs/lesson.data';
import { getUiExamplesText } from '~/features/ui-examples/ui-examples.data';
import { getMessages } from '~/i18n/messages.utils';
import { env } from '~/lib/env';

const t = getMessages('en');

export const GET: APIRoute = async () => {
  const site = { name: t['common:brand'](), summary: t['home:seo.description']() };
  const pages = await Promise.all(
    (await getDocs()).map(async ({ entry, lesson, examples, ...page }) => ({
      ...page,
      body: entry.body ?? '',
      lesson: lesson && (await getLesson(lesson)),
      extra: examples ? getUiExamplesText() : undefined,
    })),
  );
  return new Response(renderLlmsFull(site, pages, env.NPM_CREATE_AVAILABLE), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};

import type { APIRoute } from 'astro';

import { renderLlmsIndex } from '~/features/docs/docs-text.utils';
import { getDocs, getUiPages } from '~/features/docs/docs.data';
import { getMessages } from '~/i18n/messages.utils';

const t = getMessages('en');

export const GET: APIRoute = async () => {
  const site = { name: t['common:brand'](), summary: t['home:seo.description']() };
  return new Response(renderLlmsIndex(site, [...(await getDocs()), ...(await getUiPages())]), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};

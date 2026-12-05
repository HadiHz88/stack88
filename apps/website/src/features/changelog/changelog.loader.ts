import { readFile } from 'node:fs/promises';
import type { Loader } from 'astro/loaders';

import { CHANGELOG_ENTRY_ID, CHANGELOG_PATH } from './changelog.constants';

function isMissingFile(error: unknown): boolean {
  return error instanceof Error && 'code' in error && error.code === 'ENOENT';
}

// Not the glob loader: given a base outside the app, it watches the whole repository in dev.
export const changelogLoader: Loader = {
  name: 'changelog',
  load: async ({ config, store, renderMarkdown }) => {
    store.clear();

    const body = await readFile(new URL(CHANGELOG_PATH, config.root), 'utf8').catch(
      (error: unknown) => {
        if (isMissingFile(error)) {
          return undefined;
        }
        throw error;
      },
    );
    // No release has shipped yet, so the page shows its empty state.
    if (body === undefined) {
      return;
    }

    store.set({ id: CHANGELOG_ENTRY_ID, data: {}, body, rendered: await renderMarkdown(body) });
  },
};

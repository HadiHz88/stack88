import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { asCreates, formatPlan, pathExists } from '../../files/file-plan.utils.js';
import { toDomainNames } from '../../naming/naming.utils.js';
import { resolveWorkspace } from '../../workspace/workspace.utils.js';
import { API_SRC } from '../api-domain/api-domain.constants.js';
import { WEB_SRC } from './web-feature.constants.js';
import { webFeatureFiles } from './web-feature.files.js';
import { planWebFeature } from './web-feature.generator.js';

const workspace = await resolveWorkspace(import.meta.dirname);
const hasApi = await pathExists(join(workspace.root, API_SRC));
const hasWeb = await pathExists(join(workspace.root, WEB_SRC));

describe.skipIf(!hasWeb)('webFeatureFiles', () => {
  it('writes the pages, their tests and the copy of each language', async () => {
    // A scope of its own: the length of the project's would move the line breaks.
    const names = toDomainNames({ name: 'blog-posts', entity: undefined }, '@example');
    const plan = await formatPlan(
      workspace.root,
      asCreates(webFeatureFiles(names, ['en', 'fr', 'ar'])),
    );

    expect(Object.fromEntries(plan.map(({ path, content }) => [path, content]))).toMatchSnapshot();
  });

  it('falls back to English in a language it has no copy for', () => {
    const names = toDomainNames({ name: 'news', entity: 'story' }, '@example');
    const copy = Object.fromEntries(
      webFeatureFiles(names, ['en', 'de'])
        .filter(({ path }) => path.endsWith('.json'))
        .map(({ path, content }) => [path, content]),
    );

    expect(copy['packages/i18n/locales/de/news.json']).toContain('New story');
    expect(copy['packages/i18n/locales/de/news.json']).toBe(
      copy['packages/i18n/locales/en/news.json'],
    );
  });
});

describe.skipIf(!hasWeb)('planWebFeature', () => {
  it('asks for the API first', async () => {
    await expect(
      planWebFeature(workspace, { name: 'missing-things', entity: undefined }),
    ).rejects.toThrow('pnpm kit generate api-domain missing-things --owned');
  });

  it.skipIf(!hasApi)('refuses an API it cannot create and change records through', async () => {
    await expect(planWebFeature(workspace, { name: 'users', entity: undefined })).rejects.toThrow(
      'createUserSchema and updateUserSchema',
    );
  });
});

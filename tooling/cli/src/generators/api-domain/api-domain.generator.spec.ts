import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import type { FilePlan } from '../../files/file-plan.types.js';
import { pathExists } from '../../files/file-plan.utils.js';
import { resolveWorkspace } from '../../workspace/workspace.utils.js';
import { planApiDomain } from './api-domain.generator.js';

const workspace = await resolveWorkspace(import.meta.dirname);
const hasApi = await pathExists(join(workspace.root, 'apps/api'));

function created(plan: FilePlan): Record<string, string> {
  return Object.fromEntries(
    plan
      .filter((change) => change.action === 'create')
      .map((change) => [change.path, change.content]),
  );
}

function updated(plan: FilePlan, path: string): string {
  const change = plan.find((candidate) => candidate.path === path);
  if (change?.action !== 'update') {
    throw new Error(`${path} was not updated`);
  }
  return change.content;
}

// The plan reads this project, so each name here is one a real domain is unlikely to have.
describe.skipIf(!hasApi)('planApiDomain', () => {
  it('writes the skeleton domain', async () => {
    const plan = await planApiDomain(workspace, {
      name: 'sample-posts',
      entity: undefined,
      table: false,
      owned: false,
    });

    expect(created(plan)).toMatchSnapshot();
    expect(plan.map((change) => change.path)).not.toContain(
      'apps/api/src/database/schema/index.ts',
    );
  });

  it('writes the table-backed domain', async () => {
    const plan = await planApiDomain(workspace, {
      name: 'sample-posts',
      entity: undefined,
      table: true,
      owned: false,
    });

    expect(created(plan)).toMatchSnapshot();
    expect(updated(plan, 'apps/api/src/database/schema/index.ts')).toContain(
      "export { samplePosts } from './sample-posts.js';",
    );
  });

  it('writes the domain whose records belong to a user', async () => {
    const plan = await planApiDomain(workspace, {
      name: 'sample-posts',
      entity: undefined,
      table: true,
      owned: true,
    });

    expect(created(plan)).toMatchSnapshot();
    expect(updated(plan, 'packages/schemas/src/index.ts')).toContain('UpdateSamplePostInput');
  });

  it('wires the new domain into the shared indexes and AppModule', async () => {
    const plan = await planApiDomain(workspace, {
      name: 'oxen',
      entity: 'ox',
      table: false,
      owned: false,
    });

    expect(updated(plan, 'packages/schemas/src/index.ts')).toContain(
      "export { oxListQuerySchema, oxPageSchema, oxSchema } from './ox.schema.js';",
    );
    expect(updated(plan, 'packages/schemas/src/index.ts')).toContain(
      "export type { Ox, OxListQuery, OxPage } from './ox.types.js';",
    );
    expect(updated(plan, 'packages/contracts/src/index.ts')).toContain(
      "export { oxenContract } from './oxen.contract.js';",
    );
    expect(updated(plan, 'apps/api/src/app.module.ts')).toMatch(
      /import \{ OxenModule \} from '\.\/api\/oxen\/oxen\.module\.js';[\s\S]*UsersModule,[\s\S]*\n\s+OxenModule,\n\s+\],/,
    );
  });

  it('refuses a domain whose files already exist', async () => {
    await expect(
      planApiDomain(workspace, { name: 'users', entity: undefined, table: false, owned: false }),
    ).rejects.toThrow(/already exist/);
  });
});

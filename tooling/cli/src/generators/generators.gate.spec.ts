import { execFile } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { promisify } from 'node:util';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { applyPlan, pathExists } from '../files/file-plan.utils.js';
import type { Workspace } from '../workspace/workspace.types.js';
import { resolveWorkspace } from '../workspace/workspace.utils.js';
import { planApiDomain } from './api-domain/api-domain.generator.js';
import type { ApiDomainInput } from './api-domain/api-domain.types.js';
import { planWebFeature } from './web-feature/web-feature.generator.js';

const exec = promisify(execFile);

const INPUTS: readonly ApiDomainInput[] = [
  { name: 'sample-posts', entity: undefined, table: true, owned: false },
  { name: 'sample-tags', entity: undefined, table: false, owned: false },
  { name: 'sample-bookmarks', entity: undefined, table: true, owned: true },
];

const source = await resolveWorkspace(import.meta.dirname);
const hasApi = await pathExists(join(source.root, 'apps/api'));
const hasWeb = await pathExists(join(source.root, 'apps/web'));
// Placeholders: the web build is compiled, never served.
const env = {
  ...process.env,
  VITE_API_URL: 'http://localhost:3000',
  VITE_STORAGE_URL: 'http://localhost:9000',
};
let workspace: Workspace;

async function pnpm(args: readonly string[], cwd = workspace.root): Promise<string> {
  try {
    const { stdout } = await exec('pnpm', [...args], { cwd, env, maxBuffer: 64 * 1024 * 1024 });
    return stdout.trim();
  } catch (error: unknown) {
    const { stdout = '', stderr = '' } = error as { stdout?: string; stderr?: string };
    throw new Error(`pnpm ${args.join(' ')} failed:\n${stdout}\n${stderr}`, { cause: error });
  }
}

async function rootPackageName(root: string): Promise<string> {
  const manifest = JSON.parse(await readFile(join(root, 'package.json'), 'utf8')) as {
    name: string;
  };

  return manifest.name;
}

async function copyWorkingTree(from: string, to: string): Promise<void> {
  const { stdout } = await exec(
    'git',
    ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--deduplicate'],
    { cwd: from, maxBuffer: 64 * 1024 * 1024 },
  );
  const files = stdout.split('\0').filter(Boolean);

  await Promise.all(
    files.map(async (file) => {
      await mkdir(dirname(join(to, file)), { recursive: true });
      await cp(join(from, file), join(to, file), { verbatimSymlinks: true }).catch(
        (error: unknown) => {
          if (!(error instanceof Error && 'code' in error && error.code === 'ENOENT')) {
            throw error;
          }
        },
      );
    }),
  );
}

beforeAll(async () => {
  if (!hasApi) {
    return;
  }
  const root = await mkdtemp(join(tmpdir(), 'kit-gate-'));
  workspace = { root, scope: source.scope };

  await copyWorkingTree(source.root, root);
  // The temp copy may sit on another volume, which pnpm gives its own empty store; reusing the
  // source store keeps the install offline. The API's dependency tree and the root tools, plus what
  // knip loads beside them: the apps that use the contracts, and the `kit` the root depends on.
  await pnpm([
    'install',
    '--offline',
    '--frozen-lockfile',
    `--store-dir=${await pnpm(['store', 'path'], source.root)}`,
    `--filter=${await rootPackageName(source.root)}`,
    `--filter=${source.scope}/api...`,
    `--filter=...${source.scope}/contracts`,
    `--filter=${source.scope}/cli`,
    ...(hasWeb ? [`--filter=${source.scope}/web...`] : []),
  ]);
});

afterAll(async () => {
  if (!hasApi) {
    return;
  }
  await rm(workspace.root, { recursive: true, force: true });
});

describe.skipIf(!hasApi)('kit generate', () => {
  it('writes domains and pages that pass build, typecheck, lint, tests, format, depcruise and knip', async () => {
    const written: string[] = [];
    for (const input of INPUTS) {
      const plan = await planApiDomain(workspace, input);
      await applyPlan(workspace.root, plan);
      written.push(...plan.map((change) => change.path));
    }

    if (hasWeb) {
      const plan = await planWebFeature(workspace, { name: 'sample-bookmarks', entity: undefined });
      await applyPlan(workspace.root, plan);
      written.push(...plan.map((change) => change.path));
    }

    const apps = ['api', ...(hasWeb ? ['web'] : [])];
    const packages = ['schemas', 'contracts', ...(hasWeb ? ['i18n'] : [])];
    const directories = [
      ...apps.map((name) => `apps/${name}`),
      ...packages.map((name) => `packages/${name}`),
    ];
    const filters = [...apps, ...packages].map((name) => `--filter=${source.scope}/${name}`);
    // The next steps `kit` prints: the e2e specs read the tables from the migrations, and the web
    // build writes the route tree that the links are typed from.
    await pnpm([
      'exec',
      'turbo',
      'run',
      'build',
      '--filter',
      `${source.scope}/${hasWeb ? 'web' : 'contracts'}`,
    ]);
    await pnpm(['--filter', `${source.scope}/api`, 'db:generate']);
    await pnpm([
      'exec',
      'turbo',
      'run',
      'build',
      'typecheck',
      'lint',
      'test',
      '--output-logs=errors-only',
      ...filters,
    ]);
    await pnpm(['exec', 'prettier', '--check', ...written]);
    await pnpm(['exec', 'depcruise', '--config', '.dependency-cruiser.js', ...directories]);
    await pnpm(['exec', 'knip', ...directories.flatMap((directory) => ['--workspace', directory])]);

    expect(written).toContain('apps/api/src/database/schema/sample-posts.ts');
  });
});

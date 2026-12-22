import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import type { ProjectOptions } from '../project/project.types.js';
import { fetchTemplate } from '../template/template.utils.js';
import { scaffold } from './scaffold.transform.js';
import { TEMPLATE_ONLY_PATHS } from './template-only.constants.js';
import { exists, listFiles } from './tree.utils.js';

const TEMPLATE = resolve(import.meta.dirname, '../../../..');
const ALL_APPS = ['api', 'web', 'mobile', 'showcase', 'infra'] as const;
const roots: string[] = [];

async function scaffolded(project: Partial<ProjectOptions>) {
  const root = await mkdtemp(join(tmpdir(), 'create-scaffold-'));
  roots.push(root);
  await fetchTemplate(TEMPLATE, root, TEMPLATE);
  const options = { name: 'acme-app', scope: '@acme', apps: ALL_APPS, desktop: true, ...project };
  const report = await scaffold(root, options);
  const read = (path: string) => readFile(join(root, path), 'utf8');
  const json = async (path: string): Promise<unknown> => JSON.parse(await read(path));

  return { root, report, read, json };
}

afterEach(async () => {
  await Promise.all(roots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});

describe('scaffold', () => {
  it('keeping everything only renames and drops template-only files', async () => {
    const { root, report, read, json } = await scaffolded({});
    const files = await listFiles(root);
    const texts = await Promise.all(files.map((file) => read(file).catch(() => '')));

    expect(report.removed).toEqual(
      expect.arrayContaining([
        '.github/workflows/release.yml',
        'release-please-config.json',
        '.release-please-manifest.json',
        '.agents/skills/git-workflow',
      ]),
    );
    expect(report.edited).toEqual([]);
    for (const path of TEMPLATE_ONLY_PATHS) {
      expect(await exists(root, path)).toBe(false);
    }
    expect(await json('package.json')).not.toHaveProperty('version');
    expect(await read('README.md')).toMatch(/^# acme-app\n\nA TypeScript monorepo template/);
    expect(texts.filter((text) => text.includes('stack88'))).toEqual([]);
    expect(await read('apps/api/package.json')).toContain('"name": "@acme/api"');
    expect(await read('compose.yaml')).toContain('POSTGRES_DB: acme_app_db');
    for (const config of [
      'knip.json',
      'tsconfig.depcruise.json',
      '.prettierrc.json',
      '.claude/launch.json',
      '.github/workflows/ci.yml',
    ]) {
      expect(await read(config)).not.toMatch(/apps\/docs|"docs"|Build docs|~\//);
    }
  });

  it('cuts what only the template repo needs from the agent guide and README', async () => {
    const { read } = await scaffolded({});
    const guide = await read('AGENTS.md');
    const readme = await read('README.md');

    for (const text of [guide, readme]) {
      expect(text).not.toMatch(
        /apps\/docs|tooling\/create|create-stack88|@acme\/create|create @acme|~\/\*|template-only/,
      );
    }
    expect(guide).not.toMatch(/template usage|git-workflow/);
    expect(guide).toContain('serves in every locale.\n');
    expect(guide).toContain(
      'use `$/*` in\n    `apps/web` and `apps/showcase`, and `@/*` in `apps/mobile`',
    );
    expect(guide).toContain('- In `apps/web`, `apps/mobile`, and `apps/showcase`:');
    expect(guide).toMatch(
      /^## Where code goes\n[\s\S]*`tooling\/cli\/src`[\s\S]*\n\n## File roles/m,
    );
    expect(readme).not.toMatch(/Using this template|docs\/ {7}|release-please|port 4322/);
    expect(readme).toContain('`apps/mobile`).\n');
    expect(readme).toContain('## Getting started');
    expect(readme).toContain('pnpm --filter @acme/api db:migrate');
    expect(readme).toMatch(/`tsc --noEmit`; `astro check` in `apps\/showcase` +\|/);
  });

  it('drops every app but the showcase along with its config', async () => {
    const { root, report, read, json } = await scaffolded({ apps: ['showcase'] });

    for (const path of ['apps/api', 'apps/web', 'apps/mobile', 'infra', 'compose.yaml']) {
      expect(await exists(root, path)).toBe(false);
    }
    expect(Object.keys((await json('knip.json')) as { workspaces: object })).toContain(
      'workspaces',
    );
    expect(await read('knip.json')).not.toMatch(/apps\/(?:api|web|mobile)|"infra"/);
    expect(await json('tsconfig.depcruise.json')).toMatchObject({
      compilerOptions: { paths: { '$/*': ['apps/showcase/src/*'] } },
      include: ['apps/*/src', 'packages/*/src', 'tooling/*/src'],
    });
    expect(await read('tsconfig.depcruise.json')).not.toContain('@/*');
    expect(await read('.prettierrc.json')).not.toContain('apps/web');
    expect(await read('turbo.json')).not.toMatch(/VITE_API_URL|EXPO_PUBLIC_API_URL|integration/);
    expect(await read('package.json')).not.toMatch(/services:|test:integration|infra/);
    expect(await read('.github/workflows/ci.yml')).not.toMatch(
      /VITE_API_URL|services:up|docker:api/,
    );
    expect(await read('.github/workflows/ci.yml')).toContain('Build showcase');
    const jobs = (await read('.github/workflows/ci.yml')).split('\njobs:\n')[1];
    expect(jobs?.match(/^ {2}\w[\w-]*:$/gm)).toEqual(['  check:']);
    expect(await read('pnpm-workspace.yaml')).not.toContain('infra');
    expect(await json('.claude/launch.json')).toMatchObject({
      configurations: [{ name: 'showcase' }],
    });
    expect(report.docsMentioningDropped).toEqual(
      expect.arrayContaining(['README.md', 'AGENTS.md']),
    );
  });

  it.each([
    { apps: ['api'], ignored: ['@fontsource-variable/*'] },
    { apps: ['api', 'web'], ignored: undefined },
    { apps: ['showcase'], ignored: undefined },
  ] as const)('has knip ignore the theme fonts only without a Tailwind app: $apps', async (row) => {
    const { json } = await scaffolded({ apps: row.apps });
    const knip = (await json('knip.json')) as {
      workspaces: Record<string, { ignoreDependencies?: string[] }>;
    };

    expect(knip.workspaces['packages/tailwind-config']?.ignoreDependencies).toEqual(row.ignored);
  });

  it('drops the desktop shell from a kept web app', async () => {
    const { root, read } = await scaffolded({ apps: ['web'], desktop: false });
    const readme = await read('apps/web/README.md');

    expect(await exists(root, 'apps/web/src-tauri')).toBe(false);
    expect(await read('apps/web/package.json')).not.toMatch(/desktop:|@tauri-apps\/cli/);
    expect(readme).not.toMatch(/Desktop app \(Tauri\)|desktop:dev|src-tauri\/ /);
    expect(readme).toContain('## Docker');
    expect(await read('.github/workflows/ci.yml')).not.toContain('Build showcase');
    expect(await read('.claude/launch.json')).not.toContain('showcase');
  });
});

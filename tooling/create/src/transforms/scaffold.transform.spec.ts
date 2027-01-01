import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import type { ProjectOptions } from '../project/project.types.js';
import { fetchTemplate } from '../template/template.utils.js';
import { DESKTOP_REPORT_LINE, DESKTOP_SHELL } from './desktop.constants.js';
import { DOMAIN_SKILL, FEATURE_SKILL } from './dropped-skills.constants.js';
import {
  ERROR_CATALOGS,
  EXAMPLE_ERROR_CODES,
  EXAMPLE_MIGRATIONS,
  EXAMPLE_PATHS,
  EXAMPLE_REPORT_LINE,
} from './example.constants.js';
import { LANGUAGE_FOLDERS, LOCALE_LISTS } from './languages.constants.js';
import { scaffold } from './scaffold.transform.js';
import { SMALL_REPORT_LINE } from './small-paths.constants.js';
import { TEMPLATE_ONLY_PATHS } from './template-only.constants.js';
import { TITLE_SNIPPETS } from './title.constants.js';
import { exists, listFiles } from './tree.utils.js';

const TEMPLATE = resolve(import.meta.dirname, '../../../..');
const ALL_APPS = ['api', 'web', 'mobile', 'showcase', 'infra'] as const;
const roots: string[] = [];

async function scaffolded(project: Partial<ProjectOptions>) {
  const root = await mkdtemp(join(tmpdir(), 'create-scaffold-'));
  roots.push(root);
  await fetchTemplate(TEMPLATE, root, TEMPLATE);
  const options = {
    name: 'acme-app',
    title: 'Acme App',
    scope: '@acme',
    apps: ALL_APPS,
    languages: ['en', 'fr', 'ar'] as const,
    small: false,
    desktop: true,
    example: false,
    ...project,
  };
  const report = await scaffold(root, options);
  const read = (path: string) => readFile(join(root, path), 'utf8');
  const json = async (path: string): Promise<unknown> => JSON.parse(await read(path));

  return { root, report, read, json };
}

async function brokenImports(root: string): Promise<string[]> {
  const files = await listFiles(root);
  const sources = files.filter((file) => /^(?:apps\/(?:api|web)|packages)\/.*\.tsx?$/.test(file));
  const modules = new Set(files.map((file) => file.replace(/\.[jt]sx?$/, '')));
  const broken = await Promise.all(
    sources.map(async (file) =>
      [
        ...(await readFile(join(root, file), 'utf8')).matchAll(
          /(?:from|import) '(\.{1,2}\/[^']+|\$\/[^']+)'/g,
        ),
      ]
        .map(([, specifier = '']) => specifier)
        .filter((specifier) => {
          const target = specifier.startsWith('$/')
            ? join('apps/web/src', specifier.slice(2))
            : join(dirname(file), specifier);
          return !modules.has(target.replace(/\.[jt]sx?$/, ''));
        })
        .map((specifier) => `${file} imports ${specifier}`),
    ),
  );

  return broken.flat();
}

afterEach(async () => {
  await Promise.all(roots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});

describe('scaffold', () => {
  it('keeping everything only renames and drops template-only files', async () => {
    const { root, report, read, json } = await scaffolded({ example: true });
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
    expect(report.removed).not.toContain(EXAMPLE_REPORT_LINE);
    for (const path of EXAMPLE_PATHS) {
      expect(await exists(root, path)).toBe(true);
    }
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

  it('writes the title wherever people read the name', async () => {
    const title = "Ben & Jerry's $& App";
    const { read } = await scaffolded({ title });

    for (const path of Object.keys(TITLE_SNIPPETS)) {
      expect(await read(path)).toContain(
        path.endsWith('.html') ? title.replace(/&/g, '&amp;') : title,
      );
    }
    expect(await read('apps/mobile/app.json')).toContain('"slug": "acme-app"');
  });

  it('leaves no trace of the example unless it is asked for', async () => {
    const { root, report, read } = await scaffolded({});
    const code = (await listFiles(root)).filter((file) =>
      /^(?:apps\/(?:api|web)|packages\/(?:schemas|contracts|i18n))\/.*\.(?:tsx?|json|sql)$/.test(
        file,
      ),
    );
    const traces = await Promise.all(
      code.map(async (file) =>
        /post_?categor|postRelations|AppPosts|to="\/posts|features\/(?:posts|categories)|posts\.json|\bt\('posts'\)|"posts":|postsContract|categoriesContract|(?:Posts|Categories)Module|slug|['"/](?:post|category)\.\w+\.js|NAME_TAKEN|CATEGORY_NOT_FOUND|COVER_NOT_FOUND|post-?cover/i.test(
          await read(file),
        )
          ? [file]
          : [],
      ),
    );

    expect(traces.flat()).toEqual([]);
    expect(report.removed).toContain(EXAMPLE_REPORT_LINE);
    expect(await read('apps/api/src/database/relations.ts')).toContain(
      'export const relations = { ...defineRelations(schema), ...authRelations };\n',
    );
    const readme = await read('apps/api/README.md');
    expect(readme).not.toMatch(/## Posts|posts\/|categories/);
    expect(readme).toMatch(/## Users\n[\s\S]*\n\n## Profile images\n/);
    expect(await read('apps/web/README.md')).not.toMatch(/posts|categories/i);
    expect(await read('packages/i18n/README.md')).not.toContain('posts');
    for (const catalog of ERROR_CATALOGS) {
      const text = await read(catalog);
      expect(text).toContain('CANNOT_MODIFY_SELF');
      expect(EXAMPLE_ERROR_CODES.filter((errorCode) => text.includes(errorCode))).toEqual([]);
    }
  });

  it('leaves no import pointing at a file it removed with the example', async () => {
    const { root } = await scaffolded({});

    expect(await brokenImports(root)).toEqual([]);
  });

  // A later migration's snapshot would hold the example's tables and point back at a migration
  // that is gone. See "The posts example" in this package's README.
  it('finds the example migrations last, so removing them breaks no later one', async () => {
    const migrations = await readdir(join(TEMPLATE, 'apps/api/drizzle'));

    expect(migrations.toSorted().slice(-EXAMPLE_MIGRATIONS.length)).toEqual(
      EXAMPLE_MIGRATIONS.map((path) => basename(path)),
    );
  });

  it.each([
    { languages: ['en'], dropped: ['fr', 'ar'], example: true },
    { languages: ['en', 'fr'], dropped: ['ar'], example: false },
    { languages: ['en', 'ar'], dropped: ['fr'], example: false },
  ] as const)(
    'leaves no trace of the languages it drops: $dropped',
    async ({ languages, dropped, example }) => {
      const { root, read, json } = await scaffolded({ languages, example });
      const code = (await listFiles(root)).filter((file) =>
        /^(?:apps|packages)\/.*\.(?:[mc]?[jt]sx?|json|astro)$/.test(file),
      );
      const trace = new RegExp(
        dropped
          .flatMap((language) => [
            `locales/${language}/`,
            `setLocale\\('${language}'`,
            `^ *${language}: `,
          ])
          .join('|'),
        'm',
      );
      const traces = await Promise.all(
        code.map(async (file) => (trace.test(await read(file)) ? [file] : [])),
      );

      expect(traces.flat()).toEqual([]);
      for (const folder of LANGUAGE_FOLDERS) {
        expect((await readdir(join(root, folder))).toSorted()).toEqual([...languages].toSorted());
      }
      expect(await json('apps/showcase/project.inlang/settings.json')).toMatchObject({
        locales: languages,
      });
      const list = `= [${languages.map((language) => `'${language}'`).join(', ')}] as const;`;
      for (const path of LOCALE_LISTS) {
        expect(await read(path)).toContain(list);
      }
    },
  );

  it('drops languages and apps together', async () => {
    const { read } = await scaffolded({ languages: ['en'], apps: ['showcase'], desktop: false });

    expect(await read('apps/showcase/src/i18n/routes.constants.ts')).toContain(
      "'/posts/[slug]': {}",
    );
  });

  it('points Dependabot at the default branch, with one entry per ecosystem', async () => {
    const { read } = await scaffolded({});
    const config = await read('.github/dependabot.yml');

    expect(config).not.toMatch(/target-branch|open-pull-requests-limit|master/);
    expect(config.match(/package-ecosystem: \S+/g)).toEqual([
      'package-ecosystem: npm',
      'package-ecosystem: github-actions',
    ]);
    expect(config).toContain(
      '        update-types: [minor, patch]\n      security:\n        applies-to: security-updates\n',
    );
  });

  it('lets Dependabot update React once no Expo app pins it', async () => {
    const { read } = await scaffolded({ apps: ['api', 'web'] });
    const config = await read('.github/dependabot.yml');

    expect(config).not.toMatch(/Expo|expo|dependency-name: '?(?:@types\/)?react/);
    expect(config).toContain('    ignore:\n      # cache-manager 7');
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
    expect(guide).toMatch(
      /^## Where code goes\n[\s\S]*`tooling\/cli\/src`[\s\S]*\n\n## File roles/m,
    );
    expect(readme).not.toMatch(/Using this template|docs\/ {7}|release-please|port 4322/);
    expect(readme).toContain('`apps/mobile`).\n');
    expect(readme).toContain('## Getting started');
    expect(readme).toContain('pnpm --filter @acme/api db:migrate');
    expect(readme).toMatch(/`tsc --noEmit`; `astro check` in `apps\/showcase` +\|/);
  });

  it('cuts what only the template repo needs from the skills it ships', async () => {
    const { root, read } = await scaffolded({});
    const skills = (await listFiles(root)).filter((file) => file.startsWith('.agents/skills/'));
    const stale = await Promise.all(
      skills.map(async (file) =>
        /apps\/docs|apps\/<site>|@acme\/docs|SITE_LOCALES|tooling\/create/.test(await read(file))
          ? [file]
          : [],
      ),
    );

    expect(skills).toContain('.agents/skills/add-package/SKILL.md');
    expect(stale.flat()).toEqual([]);
  });

  it('drops every app but the showcase along with its config', async () => {
    const { root, report, read, json } = await scaffolded({
      apps: ['showcase'],
      desktop: false,
    });

    expect(await exists(root, 'packages/schemas/src/post.schema.ts')).toBe(false);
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
    expect(report.docsMentioningDropped).toEqual(['tooling/cli/README.md']);
  });

  it.each([
    ['api', 'web'],
    ['api', 'web', 'showcase'],
    ['api', 'mobile'],
    ['api'],
    ['web'],
    ['web', 'showcase', 'infra'],
    ['mobile'],
    ['showcase'],
    ['infra'],
  ] as const)('describes only the apps that are kept: %s %s %s', async (...apps) => {
    const { read } = await scaffolded({ apps, desktop: false });
    const dropped = ALL_APPS.filter((app) => !apps.some((kept) => kept === app));
    const mentions = {
      api: /apps\/api|@acme\/api|NestJS|services:|migrat|PGlite/,
      web: /apps\/web|@acme\/web|React Compiler|5174/,
      mobile: /apps\/mobile|@acme\/mobile|Expo |8081/,
      showcase: /apps\/showcase|@acme\/showcase|4321/,
      infra: /infra\/|`infra`|Pulumi program/,
    };

    for (const path of ['AGENTS.md', 'README.md', '.agents/skills/add-i18n-keys/SKILL.md']) {
      const text = await read(path);
      for (const app of dropped) {
        expect(text).not.toMatch(mentions[app]);
      }
      expect(text).not.toMatch(/\n{3}|,\.|`\n`,/);
    }
  });

  it.each([
    { apps: ['api', 'web'], guides: ['AGENTS.md', DOMAIN_SKILL, FEATURE_SKILL] },
    { apps: ['api', 'mobile'], guides: [] },
    { apps: ['web'], guides: [] },
  ] as const)(
    'explains how to generate web pages only with both apps: $apps',
    async ({ apps, guides }) => {
      const { root, read } = await scaffolded({ apps });
      const mentions = await Promise.all(
        ['AGENTS.md', DOMAIN_SKILL, FEATURE_SKILL].map(async (path) =>
          (await exists(root, path)) && (await read(path)).includes('generate web-feature')
            ? [path]
            : [],
        ),
      );

      expect(mentions.flat()).toEqual(guides);
    },
  );

  it('keeps a skill while an app it serves is kept, and its lock entry with it', async () => {
    const { root, json } = await scaffolded({ apps: ['web'] });
    const lock = (await json('skills-lock.json')) as { skills: object };

    for (const [skill, kept] of Object.entries({
      'react-router': true,
      'tanstack-query': true,
      'nestjs-best-practices': false,
      'expo-native-ui': false,
      astro: false,
    })) {
      expect(await exists(root, `.agents/skills/${skill}`)).toBe(kept);
      expect(Object.keys(lock.skills).includes(skill)).toBe(kept);
    }
    expect(await exists(root, '.agents/skills/add-feature')).toBe(true);
    expect(await exists(root, '.agents/skills/add-api-domain')).toBe(false);
  });

  it('keeps the browser tests while a project has both the API and the web app', async () => {
    const { root, read } = await scaffolded({ apps: ['api', 'web'] });

    expect(await read('.github/workflows/ci.yml')).toContain('name: test:browser');
    expect(await read('package.json')).toContain('"browser:up"');
    expect(await read('apps/web/package.json')).toContain('@playwright/test');
    expect(await read('compose.browser.yaml')).toContain('name: acme-app-browser\n');
    expect(await exists(root, 'apps/web/src/app.browser.spec.ts')).toBe(true);
  });

  it.each([{ apps: ['api'] }, { apps: ['web'] }, { apps: ['showcase'] }] as const)(
    'leaves no trace of the browser tests without both apps: $apps',
    async ({ apps }) => {
      const { root, read } = await scaffolded({ apps });
      const config = (await listFiles(root)).filter((file) =>
        /^(?:\.github|apps\/(?:api|web))\/|^[^/]+\.(?:json|ya?ml)$/.test(file),
      );
      const traces = await Promise.all(
        config
          .filter((file) => file !== 'pnpm-lock.yaml')
          .map(async (file) =>
            /playwright|browser:up|test:browser|browser\.spec/.test(await read(file)) ? [file] : [],
          ),
      );

      expect(traces.flat()).toEqual([]);
      expect(await exists(root, 'compose.browser.yaml')).toBe(false);
      expect(await read('.github/workflows/ci.yml')).toMatch(
        apps[0] === 'api' ? /docker build [^\n]*\n$/ : /pnpm \$\{\{ matrix\.task \}\}/,
      );
    },
  );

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

  it.each([
    { apps: ['api', 'web'], languages: ['en'], desktop: false, example: false },
    { apps: ALL_APPS, languages: ['en', 'fr', 'ar'], desktop: true, example: true },
    { apps: ['web'], languages: ['en'], desktop: false, example: false },
  ] as const)(
    'leaves no trace of what a small start leaves out: $apps, desktop $desktop, example $example',
    async (choices) => {
      const { root, report, read } = await scaffolded({ ...choices, small: true });
      const files = (await listFiles(root)).filter((file) => file.startsWith('apps/web/'));
      const traces = await Promise.all(
        files.map(async (file) =>
          /passkey|magic-?link|signIn\.social|TwoFactorCard|TwoFactorChallenge|BackupCode|qr-code|uqr|ui-catalog|DevHeader|_dev\b|useAuthMethods|to="\/ui"/i.test(
            await read(file),
          )
            ? [file]
            : [],
        ),
      );

      expect(traces.flat()).toEqual([]);
      expect(await brokenImports(root)).toEqual([]);
      expect(report.removed).toContain(SMALL_REPORT_LINE);
      expect(await read('apps/web/README.md')).toMatch(/\n5\. People sign in [\s\S]*\n7\. /);
    },
  );

  it('starts a small API with passwords only', async () => {
    const { read } = await scaffolded({ small: true });

    expect(await read('apps/api/.env.example')).toContain('\nAUTH_METHODS=password\n');
  });

  it('leaves a project without the web app alone', async () => {
    const { report } = await scaffolded({ small: true, apps: ['api'], desktop: false });

    expect(report.removed).not.toContain(SMALL_REPORT_LINE);
  });

  it('drops the desktop shell from a kept web app', async () => {
    const { root, report, read } = await scaffolded({ apps: ['web'], desktop: false });
    const readme = await read('apps/web/README.md');

    expect(await exists(root, 'apps/web/src-tauri')).toBe(false);
    expect(report.removed).toEqual(expect.arrayContaining([DESKTOP_SHELL, DESKTOP_REPORT_LINE]));
    expect(await read('apps/web/package.json')).not.toMatch(/desktop:|@tauri-apps\/cli/);
    expect(readme).toContain('## Docker');
    expect(await read('.github/workflows/ci.yml')).not.toContain('Build showcase');
    expect(await read('.claude/launch.json')).not.toContain('showcase');
  });

  it.each([
    { apps: ['api', 'web'], example: false },
    { apps: ['api', 'web'], example: true },
    { apps: ['api', 'mobile'], example: false },
    { apps: ['showcase'], example: false },
  ] as const)(
    'leaves no trace of the desktop app: $apps, example $example',
    async ({ apps, example }) => {
      const { root, read } = await scaffolded({ apps, example, desktop: false });
      const files = (await listFiles(root)).filter(
        (file) => !/^(?:pnpm-lock\.yaml|\.agents\/|packages\/ui\/src\/icons\.ts)/.test(file),
      );
      const traces = await Promise.all(
        files.map(async (file) =>
          /tauri|desktop(?!Icon)|mac-window|VITE_WEB_URL|\bbearer\b|two-factor-challenge/i.test(
            await read(file),
          )
            ? [file]
            : [],
        ),
      );

      expect(traces.flat()).toEqual([]);
    },
  );
});

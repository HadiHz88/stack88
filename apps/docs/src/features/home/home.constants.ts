import type { BrandLogo, FlowNode, TreeFolder } from '~/features/home/home.types';
import type { Locale, MessageKey } from '~/i18n/i18n.types';
import { REPOSITORY_URL } from '~/lib/site.constants';

// `pnpm create @stack88 my-app` once the package is on npm: see tooling/create/README.md, Releasing.
export const CREATE_COMMAND = `git clone ${REPOSITORY_URL}`;

export const PROJECT_TREE = [
  {
    folder: 'apps',
    entries: [
      { name: 'api', note: 'home:tree.api', icon: 'nestjs' },
      { name: 'web', note: 'home:tree.web', icon: 'react' },
      { name: 'mobile', note: 'home:tree.mobile', icon: 'expo' },
      { name: 'showcase', note: 'home:tree.showcase', icon: 'astro' },
    ],
  },
  {
    folder: 'packages',
    entries: [
      { name: 'schemas', note: 'home:tree.schemas', icon: 'zod' },
      { name: 'contracts', note: 'home:tree.contracts' },
      { name: 'i18n', note: 'home:tree.i18n' },
      { name: 'ui', note: 'home:tree.ui', icon: 'baseui' },
      { name: 'table', note: 'home:tree.table', icon: 'tanstack' },
    ],
  },
  { folder: 'tooling', entries: [{ name: 'cli', note: 'home:tree.kit' }] },
  { folder: 'infra', note: 'home:tree.infra', icon: 'pulumi', entries: [] },
] as const satisfies readonly TreeFolder[];

export const SCHEMA_FLOW_SOURCES = [
  { path: 'packages/schemas', note: 'home:contracts.schema' },
  { path: 'packages/contracts', note: 'home:contracts.contract' },
] as const satisfies readonly FlowNode[];

export const SCHEMA_FLOW_CONSUMERS = [
  { path: 'apps/api', note: 'home:contracts.api', file: 'notes.service.ts' },
  { path: 'apps/web', note: 'home:contracts.web', file: 'NoteRow.tsx' },
  { path: 'apps/mobile', note: 'home:contracts.mobile', file: 'NoteRow.tsx' },
] as const satisfies readonly (FlowNode & { file: string })[];

export const SCHEMA_DEMO_FILE = 'packages/schemas/src/note.schema.ts';

export const CHECK_STEPS = [
  { script: 'format:check', note: 'home:gate.steps.format' },
  { script: 'lint', note: 'home:gate.steps.lint' },
  { script: 'build', note: 'home:gate.steps.build' },
  { script: 'typecheck', note: 'home:gate.steps.typecheck' },
  { script: 'test', note: 'home:gate.steps.test' },
  { script: 'knip', note: 'home:gate.steps.knip' },
  { script: 'depcruise', note: 'home:gate.steps.depcruise' },
] as const satisfies readonly { script: string; note: MessageKey }[];

// Shown as written in every locale: the point is seeing the three side by side.
export const LANGUAGE_SAMPLES = [
  {
    locale: 'en',
    sentence: 'Your project is ready.',
    detail: 'Four apps, nine packages, every check green.',
    action: 'Open',
  },
  {
    locale: 'fr',
    sentence: 'Votre projet est prêt.',
    detail: 'Quatre applications, neuf paquets, tout est au vert.',
    action: 'Ouvrir',
  },
  {
    locale: 'ar',
    sentence: 'مشروعك جاهز.',
    detail: 'أربعة تطبيقات وتسع حزم، وجميع الفحوصات ناجحة.',
    action: 'فتح',
  },
] as const satisfies readonly {
  locale: Locale;
  sentence: string;
  detail: string;
  action: string;
}[];

export const STACK_LOGOS = [
  { name: 'TypeScript', icon: 'typescript', color: '#3178C6' },
  { name: 'NestJS', icon: 'nestjs', color: '#E0234E' },
  { name: 'Drizzle', icon: 'drizzle', color: '#C5F74F' },
  { name: 'PostgreSQL', icon: 'postgresql', color: '#4169E1' },
  { name: 'Redis', icon: 'redis', color: '#FF4438' },
  { name: 'Better Auth', icon: 'betterauth' },
  { name: 'Zod', icon: 'zod', color: '#408AFF' },
  { name: 'React', icon: 'react', color: '#61DAFB' },
  { name: 'Vite', icon: 'vite', color: '#9135FF' },
  { name: 'TanStack', icon: 'tanstack' },
  { name: 'Tailwind CSS', icon: 'tailwindcss', color: '#06B6D4' },
  { name: 'Tauri', icon: 'tauri', color: '#24C8D8' },
  { name: 'Expo', icon: 'expo' },
  { name: 'Astro', icon: 'astro', color: '#BC52EE' },
  { name: 'Vitest', icon: 'vitest', color: '#00FF74' },
  { name: 'Oxc', icon: 'oxc', color: '#00F7F1' },
  { name: 'Turborepo', icon: 'turborepo', color: '#FF1E56' },
  { name: 'pnpm', icon: 'pnpm', color: '#F69220' },
  { name: 'Pulumi', icon: 'pulumi', color: '#8A3391' },
] as const satisfies readonly BrandLogo[];

// The tree fills in once the hero command has typed itself: its 300ms delay plus 1100ms of typing.
export const TREE_REVEAL_AFTER = '1400ms';

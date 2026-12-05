import type { FlowNode, TreeFolder } from '~/features/home/home.types';
import type { Locale, MessageKey } from '~/i18n/i18n.types';

export const CREATE_COMMAND = 'pnpm create stack88 my-app';

export const PROJECT_TREE = [
  {
    folder: 'apps',
    entries: [
      { name: 'api', note: 'home:tree.api' },
      { name: 'web', note: 'home:tree.web' },
      { name: 'mobile', note: 'home:tree.mobile' },
      { name: 'showcase', note: 'home:tree.showcase' },
    ],
  },
  {
    folder: 'packages',
    entries: [
      { name: 'schemas', note: 'home:tree.schemas' },
      { name: 'contracts', note: 'home:tree.contracts' },
      { name: 'i18n', note: 'home:tree.i18n' },
      { name: 'ui', note: 'home:tree.ui' },
      { name: 'table', note: 'home:tree.table' },
    ],
  },
  { folder: 'tooling', entries: [{ name: 'cli', note: 'home:tree.kit' }] },
  { folder: 'infra', note: 'home:tree.infra', entries: [] },
] as const satisfies readonly TreeFolder[];

export const SCHEMA_FLOW_SOURCES = [
  { path: 'packages/schemas', note: 'home:contracts.schema' },
  { path: 'packages/contracts', note: 'home:contracts.contract' },
] as const satisfies readonly FlowNode[];

export const SCHEMA_FLOW_CONSUMERS = [
  { path: 'apps/api', note: 'home:contracts.api' },
  { path: 'apps/web', note: 'home:contracts.web' },
  { path: 'apps/mobile', note: 'home:contracts.mobile' },
] as const satisfies readonly FlowNode[];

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
  { locale: 'en', sentence: 'Your project is ready.' },
  { locale: 'fr', sentence: 'Votre projet est prêt.' },
  { locale: 'ar', sentence: 'مشروعك جاهز.' },
] as const satisfies readonly { locale: Locale; sentence: string }[];

import type { SetupReport } from '../setup/setup.types.js';
import { hasProjectNode } from './node-version.utils.js';
import { PROJECT_NODE_MAJOR } from './project.constants.js';
import type { ProjectOptions } from './project.types.js';

export function nextSteps(
  directory: string | undefined,
  project: ProjectOptions,
  setup: SetupReport,
  nodeVersion: string,
): string[] {
  const api = project.apps.includes('api');
  const envWritten = setup.envFiles.length > 0;

  return [
    ...(directory === undefined ? [] : [`cd ${directory}`]),
    ...(hasProjectNode(nodeVersion)
      ? []
      : [`nvm install   # or another way to get Node ${PROJECT_NODE_MAJOR}`]),
    ...(setup.installed ? [] : ['pnpm install']),
    ...(api && !envWritten
      ? ['cp apps/api/.env.example apps/api/.env   # then set BETTER_AUTH_SECRET']
      : []),
    ...(project.apps.includes('web') && !envWritten
      ? ['cp apps/web/.env.example apps/web/.env']
      : []),
    ...(api ? ['pnpm services:up', `pnpm --filter ${project.scope}/api db:migrate`] : []),
    'pnpm dev',
  ];
}

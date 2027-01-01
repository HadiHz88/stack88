import { describe, expect, it } from 'vitest';

import { nextSteps } from './next-steps.utils.js';
import { PROJECT_NODE_MAJOR } from './project.constants.js';

const NOTHING_SET_UP = { envFiles: [], installed: false, git: undefined };
const NODE = `${PROJECT_NODE_MAJOR}.1.0`;

const project = {
  name: 'acme',
  title: 'Acme',
  scope: '@acme',
  apps: ['api', 'web'],
  desktop: true,
  small: false,
  languages: ['en'],
  example: false,
} as const;

describe('nextSteps', () => {
  it('covers install, env files and the database when nothing was set up', () => {
    expect(nextSteps('acme', project, NOTHING_SET_UP, NODE)).toEqual([
      'cd acme',
      'pnpm install',
      'cp apps/api/.env.example apps/api/.env   # then set BETTER_AUTH_SECRET',
      'cp apps/web/.env.example apps/web/.env',
      'pnpm services:up',
      'pnpm --filter @acme/api db:migrate',
      'pnpm dev',
    ]);
  });

  it('switches Node before the install when this one is too old for the project', () => {
    expect(nextSteps('acme', project, NOTHING_SET_UP, '24.14.1').slice(0, 3)).toEqual([
      'cd acme',
      'nvm install   # or another way to get Node 26',
      'pnpm install',
    ]);
  });

  it('skips what is already done and the database without an API', () => {
    const setup = { envFiles: ['apps/web/.env'], installed: true, git: 'committed' } as const;

    expect(nextSteps(undefined, { ...project, apps: ['web'] }, setup, NODE)).toEqual(['pnpm dev']);
  });
});

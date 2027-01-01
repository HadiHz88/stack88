import { describe, expect, it } from 'vitest';

import { nextSteps } from './next-steps.utils.js';

const project = {
  name: 'acme',
  title: 'Acme',
  scope: '@acme',
  apps: ['api', 'web'],
  desktop: true,
  example: false,
} as const;

describe('nextSteps', () => {
  it('covers install, env files and the database when nothing was set up', () => {
    expect(nextSteps('acme', project, { envFiles: [], installed: false, git: undefined })).toEqual([
      'cd acme',
      'pnpm install',
      'cp apps/api/.env.example apps/api/.env   # then set BETTER_AUTH_SECRET',
      'cp apps/web/.env.example apps/web/.env',
      'pnpm services:up',
      'pnpm --filter @acme/api db:migrate',
      'pnpm dev',
    ]);
  });

  it('skips what is already done and the database without an API', () => {
    const setup = { envFiles: ['apps/web/.env'], installed: true, git: 'committed' } as const;

    expect(nextSteps(undefined, { ...project, apps: ['web'] }, setup)).toEqual(['pnpm dev']);
  });
});

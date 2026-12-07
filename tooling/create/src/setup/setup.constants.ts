import type { InstallProgress } from './setup.types.js';

export const ENV_APPS = ['api', 'web', 'mobile'] as const;

export const AUTH_SECRET_LINE = /^BETTER_AUTH_SECRET=.*$/m;

export const AUTH_SECRET_BYTES = 32;

export const LOCKFILE = 'pnpm-lock.yaml';

export const LOCKFILE_SYNC_ARGS = ['install', '--lockfile-only', '--reporter=ndjson'] as const;

export const INSTALL_ARGS = ['install', '--frozen-lockfile', '--reporter=ndjson'] as const;

export const INSTALL_SHARE_CAP = 0.99;

export const EMPTY_INSTALL_PROGRESS: InstallProgress = {
  expected: undefined,
  skipped: 0,
  reused: 0,
  downloaded: 0,
  imported: 0,
  error: undefined,
};

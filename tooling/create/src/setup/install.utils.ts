import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { CliError } from '../cli/cli.error.js';
import { stream } from './process.utils.js';
import {
  EMPTY_INSTALL_PROGRESS,
  INSTALL_ARGS,
  INSTALL_SHARE_CAP,
  LOCKFILE,
  LOCKFILE_SYNC_ARGS,
} from './setup.constants.js';
import type { InstallProgress, PnpmLogLine } from './setup.types.js';

const PROGRESS_COUNTERS = {
  found_in_store: 'reused',
  fetched: 'downloaded',
  imported: 'imported',
} as const;

// pnpm 9+ writes the lockfile as several YAML documents; the packages are the two-space-indented
// keys under `snapshots:` in the last one.
export function countLockfilePackages(lockfile: string): number | undefined {
  const lines = (lockfile.split(/^---$/m).at(-1) ?? '').split('\n');
  const start = lines.indexOf('snapshots:');
  if (start === -1) {
    return undefined;
  }
  const section = lines.slice(start + 1);
  const end = section.findIndex((line) => /^\S/.test(line));

  return (end === -1 ? section : section.slice(0, end)).filter((line) => /^ {2}\S/.test(line))
    .length;
}

function parseLine(line: string): PnpmLogLine | undefined {
  try {
    const value: unknown = JSON.parse(line);
    return typeof value === 'object' && value !== null ? value : undefined;
  } catch {
    return undefined;
  }
}

function isCounted(status: unknown): status is keyof typeof PROGRESS_COUNTERS {
  return typeof status === 'string' && Object.hasOwn(PROGRESS_COUNTERS, status);
}

export function readInstallLine(progress: InstallProgress, line: string): InstallProgress {
  const event = parseLine(line);
  if (event === undefined) {
    return progress;
  }
  if (event.name === 'pnpm:progress' && isCounted(event.status)) {
    const counter = PROGRESS_COUNTERS[event.status];
    return { ...progress, [counter]: progress[counter] + 1 };
  }
  if (event.name === 'pnpm:skipped-optional-dependency') {
    return { ...progress, skipped: progress.skipped + 1 };
  }
  if (event.level === 'error' && typeof event.message === 'string') {
    return { ...progress, error: event.message };
  }

  return progress;
}

// pnpm reports packages as it reaches them, never how many remain, so the lockfile sets the
// target. Platform-specific optional packages are announced as skipped at the start and never
// linked, so they come off it; the rest is close but not exact, hence the cap below done.
export function installShare({ expected, skipped, imported }: InstallProgress): number | undefined {
  const total = expected === undefined ? 0 : expected - skipped;
  if (total <= 0) {
    return undefined;
  }

  return Math.min(imported / total, INSTALL_SHARE_CAP);
}

async function expectedPackages(root: string): Promise<number | undefined> {
  const lockfile = await readFile(join(root, LOCKFILE), 'utf8').catch(() => undefined);

  return lockfile === undefined ? undefined : countLockfilePackages(lockfile);
}

async function pnpm(
  root: string,
  args: readonly string[],
  start: InstallProgress,
  onProgress: (progress: InstallProgress) => void,
): Promise<InstallProgress> {
  let progress = start;
  const code = await stream('pnpm', args, root, (line) => {
    const next = readInstallLine(progress, line);
    if (next !== progress) {
      progress = next;
      onProgress(progress);
    }
  });
  if (code !== 0) {
    throw new CliError(
      progress.error ?? `pnpm ${args.join(' ')} exited with code ${String(code)}.`,
    );
  }

  return progress;
}

// Dropping apps and renaming the scope leave the template's lockfile out of step with the
// workspace; syncing it takes under a second.
async function syncLockfile(root: string): Promise<void> {
  await pnpm(root, LOCKFILE_SYNC_ARGS, EMPTY_INSTALL_PROGRESS, () => undefined);
}

export async function refreshLockfile(root: string): Promise<boolean> {
  return syncLockfile(root).then(
    () => true,
    () => false,
  );
}

// Synced first so the lockfile's package count matches what the install will link.
export async function installDependencies(
  root: string,
  onProgress: (progress: InstallProgress) => void,
): Promise<InstallProgress> {
  await syncLockfile(root);
  const start = { ...EMPTY_INSTALL_PROGRESS, expected: await expectedPackages(root) };
  onProgress(start);

  return pnpm(root, INSTALL_ARGS, start, onProgress);
}

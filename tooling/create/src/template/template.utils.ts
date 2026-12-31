import { execFile } from 'node:child_process';
import { cp, mkdir, readdir, readFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { downloadTemplate } from 'giget';

import { CliError } from '../cli/cli.error.js';
import { GIT_LIST_MAX_BUFFER, SKIPPED_PATHS, TEMPLATE_REPOSITORY } from './template.constants.js';

const exec = promisify(execFile);

export async function ownVersion(): Promise<string> {
  const manifest: unknown = JSON.parse(
    await readFile(new URL('../../package.json', import.meta.url), 'utf8'),
  );
  const version =
    typeof manifest === 'object' && manifest !== null && 'version' in manifest
      ? manifest.version
      : undefined;

  return typeof version === 'string' ? version : '0.0.0';
}

export function defaultTemplate(version: string): string {
  return `${TEMPLATE_REPOSITORY}#v${version}`;
}

export function templateLabel(source: string | undefined, version: string): string {
  if (source === undefined) {
    return `v${version}`;
  }

  return isLocal(source) ? '(local checkout)' : source;
}

function isSkipped(path: string): boolean {
  return SKIPPED_PATHS.some((skipped) => path.startsWith(skipped));
}

function isLocal(source: string): boolean {
  return source.startsWith('.') || isAbsolute(source);
}

export async function assertEmptyDirectory(dir: string): Promise<void> {
  const entries = await readdir(dir).catch(() => []);
  if (entries.length > 0) {
    throw new CliError(`${dir} already exists and is not empty.`);
  }
}

async function copyCheckout(from: string, to: string): Promise<void> {
  const { stdout } = await exec(
    'git',
    ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--deduplicate'],
    { cwd: from, maxBuffer: GIT_LIST_MAX_BUFFER },
  ).catch(() => {
    throw new CliError(`${from} is not a git checkout of the template.`);
  });
  const files = stdout.split('\0').filter((file) => file && !isSkipped(file));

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

export async function fetchTemplate(source: string, dir: string, cwd: string): Promise<void> {
  if (isLocal(source)) {
    await copyCheckout(resolve(cwd, source), dir);
    return;
  }

  try {
    await downloadTemplate(source, {
      dir,
      force: true,
      registry: false,
      silent: true,
      ignore: isSkipped,
    });
  } catch (error: unknown) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new CliError(`Could not download ${source}: ${reason}`);
  }
}

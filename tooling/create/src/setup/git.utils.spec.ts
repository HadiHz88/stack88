import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { commitStartingPoint, initRepository, isInsideRepository } from './git.utils.js';

const exec = promisify(execFile);

let root: string;

async function git(...args: string[]): Promise<string> {
  const { stdout } = await exec('git', args, { cwd: root });
  return stdout.trim();
}

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'create-git-'));
  await initRepository(root);
  await git('config', 'user.email', 'dev@example.com');
  await git('config', 'user.name', 'Dev');
  await git('config', 'commit.gpgsign', 'false');
  await writeFile(join(root, 'package.json'), '{}\n');
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('isInsideRepository', () => {
  it('finds a repository above the directory', async () => {
    await mkdir(join(root, 'examples'));
    expect(await isInsideRepository(join(root, 'examples'))).toBe(true);
  });

  it('finds none above the repository, or for a directory that is missing', async () => {
    expect(await isInsideRepository(tmpdir())).toBe(false);
    expect(await isInsideRepository(join(root, 'missing'))).toBe(false);
  });
});

describe('commitStartingPoint', () => {
  it('commits every file once the lockfile is in step', async () => {
    expect(await commitStartingPoint(root, 'v1.0.0', () => Promise.resolve(true))).toBe(
      'committed',
    );
    expect(await git('log', '--format=%s')).toBe('chore: start from stack88 v1.0.0');
    expect(await git('status', '--porcelain')).toBe('');
  });

  it('makes no commit while the lockfile still describes the template', async () => {
    expect(await commitStartingPoint(root, 'v1.0.0', () => Promise.resolve(false))).toBe(
      'stale-lockfile',
    );
    expect(await git('rev-list', '--all')).toBe('');
    expect(await git('status', '--porcelain')).toBe('?? package.json');
  });
});

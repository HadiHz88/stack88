import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { writeEnvFiles } from './env.utils.js';

let root: string;

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'create-env-'));
  await mkdir(join(root, 'apps/api'), { recursive: true });
  await mkdir(join(root, 'apps/web'), { recursive: true });
  await writeFile(join(root, 'apps/api/.env.example'), 'PORT=3000\nBETTER_AUTH_SECRET=\n');
  await writeFile(join(root, 'apps/web/.env.example'), 'VITE_API_URL=http://localhost:3000\n');
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('writeEnvFiles', () => {
  it('copies each kept app example and fills in a fresh auth secret', async () => {
    expect(await writeEnvFiles(root, ['api', 'web', 'mobile'])).toEqual([
      'apps/api/.env',
      'apps/web/.env',
    ]);

    const api = await readFile(join(root, 'apps/api/.env'), 'utf8');
    expect(api).toMatch(/^PORT=3000\nBETTER_AUTH_SECRET=[A-Za-z0-9+/]{43}=\n$/);
    expect(await readFile(join(root, 'apps/web/.env'), 'utf8')).toBe(
      'VITE_API_URL=http://localhost:3000\n',
    );
  });

  it('never overwrites an existing .env', async () => {
    await writeFile(join(root, 'apps/api/.env'), 'BETTER_AUTH_SECRET=mine\n');

    expect(await writeEnvFiles(root, ['api'])).toEqual([]);
    expect(await readFile(join(root, 'apps/api/.env'), 'utf8')).toBe('BETTER_AUTH_SECRET=mine\n');
  });
});

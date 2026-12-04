import { randomBytes } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { APP_DIRECTORIES } from '../project/project.constants.js';
import type { AppName } from '../project/project.types.js';
import { exists } from '../transforms/tree.utils.js';
import { AUTH_SECRET_BYTES, AUTH_SECRET_LINE, ENV_APPS } from './setup.constants.js';

async function writeEnvFile(root: string, app: AppName): Promise<string | undefined> {
  const directory = APP_DIRECTORIES[app];
  const example = `${directory}/.env.example`;
  const target = `${directory}/.env`;
  if (!(await exists(root, example)) || (await exists(root, target))) {
    return undefined;
  }

  const text = await readFile(join(root, example), 'utf8');
  const secret = randomBytes(AUTH_SECRET_BYTES).toString('base64');
  await writeFile(
    join(root, target),
    text.replace(AUTH_SECRET_LINE, `BETTER_AUTH_SECRET=${secret}`),
  );

  return target;
}

export async function writeEnvFiles(root: string, apps: readonly AppName[]): Promise<string[]> {
  const targets = await Promise.all(
    ENV_APPS.filter((app) => apps.includes(app)).map((app) => writeEnvFile(root, app)),
  );

  return targets.filter((target) => target !== undefined);
}

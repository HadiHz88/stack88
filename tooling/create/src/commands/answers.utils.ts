import { basename } from 'node:path';

import type { CreateArgs } from '../cli/cli.types.js';
import { APP_DESCRIPTIONS, APP_NAMES } from '../project/project.constants.js';
import type { ProjectOptions, SetupOptions } from '../project/project.types.js';
import { checked, normalizeScope, validateName, validateScope } from '../project/project.utils.js';
import { askConfirm, askMany, askText } from '../ui/terminal.js';

async function answer<T>(
  given: T | undefined,
  prompting: boolean,
  ask: () => Promise<T>,
  fallback: T,
): Promise<T> {
  if (given !== undefined) {
    return given;
  }

  return prompting ? ask() : fallback;
}

export async function collectProject(
  args: CreateArgs,
  prompting: boolean,
  target: string,
): Promise<ProjectOptions> {
  const suggested = basename(target);
  const name = checked(
    'name',
    await answer(
      args.name,
      prompting,
      () => askText('Project name:', validateName, suggested),
      suggested,
    ),
    validateName,
  );
  const scope = normalizeScope(
    checked(
      'scope',
      await answer(
        args.scope,
        prompting,
        () => askText('npm scope:', validateScope, `@${name}`),
        `@${name}`,
      ),
      validateScope,
    ),
  );
  const choices = APP_NAMES.map((app) => ({ value: app, hint: APP_DESCRIPTIONS[app] }));
  const apps = await answer(
    args.apps,
    prompting,
    () => askMany('Apps to keep (space toggles, enter confirms):', choices),
    [...APP_NAMES],
  );
  const desktop =
    apps.includes('web') &&
    (await answer(
      args.desktop,
      prompting,
      () => askConfirm('Keep the Tauri desktop shell?', true),
      true,
    ));

  return { name, scope, apps, desktop };
}

export async function collectSetup(
  args: CreateArgs,
  prompting: boolean,
  hasRepository: boolean,
): Promise<SetupOptions> {
  const env = await answer(
    args.env,
    prompting,
    () => askConfirm('Write .env files with a fresh auth secret?', true),
    false,
  );
  const install = await answer(
    args.install,
    prompting,
    () => askConfirm('Install dependencies with pnpm?', true),
    false,
  );
  const git =
    !hasRepository &&
    (await answer(
      args.git,
      prompting,
      () => askConfirm('Initialize git and commit?', true),
      false,
    ));

  return { env, install, git };
}

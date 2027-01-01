import { basename, resolve } from 'node:path';

import { CliError } from '../cli/cli.error.js';
import type { CreateArgs } from '../cli/cli.types.js';
import { APP_DESCRIPTIONS, APP_NAMES } from '../project/project.constants.js';
import type { ProjectOptions, SetupOptions } from '../project/project.types.js';
import {
  checked,
  normalizeScope,
  titleFromName,
  validateName,
  validateScope,
  validateTitle,
} from '../project/project.utils.js';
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

export async function collectTarget(
  args: CreateArgs,
  prompting: boolean,
  cwd: string,
): Promise<string> {
  if (args.here) {
    return cwd;
  }

  const directory = await answer(
    args.directory ?? args.name,
    prompting,
    () => askText('Project name:', validateName, 'my-app'),
    undefined,
  );
  if (directory === undefined) {
    throw new CliError('Pass a directory or --name, or --here to use the current one.');
  }

  return resolve(cwd, directory);
}

async function collectNames(
  args: CreateArgs,
  prompting: boolean,
  target: string,
): Promise<Pick<ProjectOptions, 'name' | 'title' | 'scope'>> {
  const fromDirectory = basename(target);
  const name = checked(
    'name',
    await answer(
      args.name ?? (validateName(fromDirectory) === undefined ? fromDirectory : undefined),
      prompting,
      () => askText('Project name:', validateName),
      fromDirectory,
    ),
    validateName,
  );
  const title = checked(
    'title',
    await answer(
      args.title,
      prompting,
      () => askText('Name people will see:', validateTitle, titleFromName(name)),
      titleFromName(name),
    ),
    validateTitle,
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

  return { name, title, scope };
}

export async function collectProject(
  args: CreateArgs,
  prompting: boolean,
  target: string,
): Promise<ProjectOptions> {
  const names = await collectNames(args, prompting, target);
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

  const example =
    apps.includes('api') &&
    (await answer(
      args.example,
      prompting,
      () => askConfirm('Include the posts example, a finished feature to read?', false),
      false,
    ));

  return { ...names, apps, desktop, example };
}

export async function collectSetup(
  args: CreateArgs,
  prompting: boolean,
  hasRepository: boolean,
  insideRepository: boolean,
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
      () =>
        insideRepository
          ? askConfirm('This is inside a git repository. Create another one here?', false)
          : askConfirm('Initialize git and commit?', true),
      false,
    ));

  return { env, install, git };
}

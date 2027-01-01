import { basename, resolve } from 'node:path';

import { CliError } from '../cli/cli.error.js';
import type { CreateArgs } from '../cli/cli.types.js';
import {
  APP_DESCRIPTIONS,
  APP_NAMES,
  BASE_LANGUAGE,
  LANGUAGE_NAMES,
  LANGUAGES,
  SMALL_APPS,
} from '../project/project.constants.js';
import type { Language, ProjectOptions } from '../project/project.types.js';
import {
  checked,
  normalizeScope,
  titleFromName,
  validateName,
  validateScope,
  validateTitle,
} from '../project/project.utils.js';
import { askConfirm, askMany, askText } from '../ui/terminal.js';
import { answer } from './answer.utils.js';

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

async function askLanguages(small: boolean): Promise<Language[]> {
  const optional = LANGUAGES.filter((language) => language !== BASE_LANGUAGE);
  const chosen = await askMany(
    'Languages besides English (space toggles, enter confirms):',
    optional.map((language) => ({ value: language, hint: LANGUAGE_NAMES[language] })),
    { selected: small ? [] : optional },
  );

  return [BASE_LANGUAGE, ...chosen];
}

export async function collectProject(
  args: CreateArgs,
  prompting: boolean,
  target: string,
): Promise<ProjectOptions> {
  const names = await collectNames(args, prompting, target);
  const small = await answer(
    args.small,
    prompting,
    () =>
      askConfirm('Start small? The API and the web app, with email and password sign-in.', false),
    false,
  );
  const askingMore = prompting && !small;
  const choices = APP_NAMES.map((app) => ({ value: app, hint: APP_DESCRIPTIONS[app] }));
  const apps = await answer(
    args.apps,
    askingMore,
    () =>
      askMany('Apps to keep (space toggles, enter confirms):', choices, {
        refuseNone: 'Keep at least one app.',
      }),
    small ? [...SMALL_APPS] : [...APP_NAMES],
  );
  const languages = await answer(
    args.languages,
    prompting,
    () => askLanguages(small),
    small ? [BASE_LANGUAGE] : [...LANGUAGES],
  );
  const desktop =
    apps.includes('web') &&
    (await answer(
      args.desktop,
      askingMore,
      () => askConfirm('Keep the Tauri desktop shell?', true),
      !small,
    ));

  const example =
    apps.includes('api') &&
    (await answer(
      args.example,
      askingMore,
      () => askConfirm('Include the posts example, a finished feature to read?', false),
      false,
    ));

  return { ...names, small, apps, languages, desktop, example };
}

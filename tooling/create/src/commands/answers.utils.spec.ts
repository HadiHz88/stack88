import { describe, expect, it } from 'vitest';

import { parseCommand } from '../cli/args.utils.js';
import { CliError } from '../cli/cli.error.js';
import type { CreateArgs } from '../cli/cli.types.js';
import { collectProject, collectTarget } from './answers.utils.js';

const CWD = '/work';

function argsOf(argv: readonly string[]): CreateArgs {
  const command = parseCommand(argv);
  if (command.kind !== 'create') {
    throw new Error('expected a create command');
  }
  return command.args;
}

describe('collectTarget', () => {
  it('creates the directory it is given', async () => {
    expect(await collectTarget(argsOf(['acme']), false, CWD)).toBe('/work/acme');
  });

  it('creates ./<name> when only a name is given', async () => {
    expect(await collectTarget(argsOf(['--name', 'acme']), false, CWD)).toBe('/work/acme');
  });

  it('uses the current directory with --here', async () => {
    expect(await collectTarget(argsOf(['--here']), false, CWD)).toBe(CWD);
  });

  it('refuses to guess a directory without a terminal', async () => {
    await expect(collectTarget(argsOf(['-y']), false, CWD)).rejects.toBeInstanceOf(CliError);
  });
});

describe('collectProject', () => {
  it('names the project after its directory without asking', async () => {
    const project = await collectProject(argsOf(['acme']), false, '/work/acme');
    expect(project).toMatchObject({ name: 'acme', title: 'Acme', scope: '@acme' });
  });

  it('shows people the name as words, or the title it is given', async () => {
    const titleOf = async (argv: readonly string[]) =>
      (await collectProject(argsOf(argv), false, '/work/acme-app')).title;

    expect(await titleOf(['acme-app'])).toBe('Acme App');
    expect(await titleOf(['acme-app', '--title', "Ben & Jerry's"])).toBe("Ben & Jerry's");
    await expect(titleOf(['acme-app', '--title', '<b>Acme</b>'])).rejects.toThrow(/Invalid title/);
  });

  it('prefers --name over the directory', async () => {
    const project = await collectProject(
      argsOf(['acme', '--name', 'acme-app']),
      false,
      '/work/acme',
    );
    expect(project.name).toBe('acme-app');
  });

  it('rejects a directory name that is not kebab-case when it cannot ask', async () => {
    await expect(collectProject(argsOf(['My App']), false, '/work/My App')).rejects.toThrow(
      /Invalid name "My App"/,
    );
  });

  it('keeps every language unless told otherwise', async () => {
    const languagesOf = async (argv: readonly string[]) =>
      (await collectProject(argsOf(argv), false, '/work/acme')).languages;

    expect(await languagesOf(['acme'])).toEqual(['en', 'fr', 'ar']);
    expect(await languagesOf(['acme', '--languages', 'en'])).toEqual(['en']);
  });

  it('starts small with the API and the web app in English, unless told otherwise', async () => {
    const small = await collectProject(argsOf(['acme', '--small']), false, '/work/acme');
    const more = await collectProject(
      argsOf(['acme', '--small', '--apps', 'api,mobile,web', '--languages', 'en,fr', '--desktop']),
      false,
      '/work/acme',
    );

    expect(small).toMatchObject({
      small: true,
      apps: ['api', 'web'],
      languages: ['en'],
      desktop: false,
      example: false,
    });
    expect(more).toMatchObject({
      small: true,
      apps: ['api', 'web', 'mobile'],
      languages: ['en', 'fr'],
      desktop: true,
    });
  });

  it.each([
    [['acme'], false],
    [['acme', '--example'], true],
    [['acme', '--example', '--apps', 'web'], false],
  ])('decides on the example for %j', async (argv, example) => {
    const project = await collectProject(argsOf(argv), false, '/work/acme');
    expect(project.example).toBe(example);
  });
});

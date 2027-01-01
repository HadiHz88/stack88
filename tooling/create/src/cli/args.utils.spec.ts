import { describe, expect, it } from 'vitest';

import { parseCommand } from './args.utils.js';
import { CliError } from './cli.error.js';

describe('parseCommand', () => {
  it('shows help', () => {
    expect(parseCommand(['-h'])).toEqual({ kind: 'help' });
  });

  it('leaves everything undecided so the user can be asked', () => {
    expect(parseCommand([])).toEqual({
      kind: 'create',
      args: {
        directory: undefined,
        name: undefined,
        scope: undefined,
        small: undefined,
        apps: undefined,
        languages: undefined,
        desktop: undefined,
        example: undefined,
        env: undefined,
        install: undefined,
        git: undefined,
        template: undefined,
        here: false,
        dryRun: false,
        yes: false,
      },
    });
  });

  it('reads every flag', () => {
    const argv = ['acme', '--name', 'acme-app', '--scope', '@acme', '--small', '--apps', 'web,api'];
    const flags = [
      '--languages',
      'fr,en',
      '--no-desktop',
      '--example',
      '--env',
      '--install',
      '--git',
      '--template',
      '.',
      '--dry-run',
      '-y',
    ];

    expect(parseCommand([...argv, ...flags])).toEqual({
      kind: 'create',
      args: {
        directory: 'acme',
        name: 'acme-app',
        scope: '@acme',
        small: true,
        apps: ['api', 'web'],
        languages: ['en', 'fr'],
        desktop: false,
        example: true,
        env: true,
        install: true,
        git: true,
        template: '.',
        here: false,
        dryRun: true,
        yes: true,
      },
    });
  });

  it.each([
    [['acme', 'extra']],
    [['acme', '--here']],
    [['--apps', 'web,desktop']],
    [['--apps', ',']],
    [['--unknown']],
  ])('rejects %j', (argv) => {
    expect(() => parseCommand(argv)).toThrow(CliError);
  });
});

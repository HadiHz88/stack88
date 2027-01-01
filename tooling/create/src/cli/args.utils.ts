import { parseArgs } from 'node:util';

import { parseApps, parseLanguages } from '../project/project.utils.js';
import { CliError } from './cli.error.js';
import type { CliCommand } from './cli.types.js';

function readArgs(argv: readonly string[]) {
  try {
    return parseArgs({
      args: [...argv],
      allowPositionals: true,
      allowNegative: true,
      options: {
        name: { type: 'string' },
        title: { type: 'string' },
        scope: { type: 'string' },
        small: { type: 'boolean' },
        apps: { type: 'string' },
        languages: { type: 'string' },
        desktop: { type: 'boolean' },
        example: { type: 'boolean' },
        env: { type: 'boolean' },
        install: { type: 'boolean' },
        git: { type: 'boolean' },
        template: { type: 'string' },
        here: { type: 'boolean', default: false },
        'dry-run': { type: 'boolean', default: false },
        yes: { type: 'boolean', short: 'y', default: false },
        help: { type: 'boolean', short: 'h', default: false },
      },
    });
  } catch (error: unknown) {
    throw new CliError(error instanceof Error ? error.message : String(error));
  }
}

export function parseCommand(argv: readonly string[]): CliCommand {
  const { values, positionals } = readArgs(argv);
  const [directory, ...extra] = positionals;

  if (values.help) {
    return { kind: 'help' };
  }
  if (extra.length > 0) {
    throw new CliError(`Unexpected arguments: ${extra.join(' ')}.`);
  }
  if (values.here && directory !== undefined) {
    throw new CliError('Pass either a directory or --here, not both.');
  }

  return {
    kind: 'create',
    args: {
      directory,
      name: values.name,
      title: values.title,
      scope: values.scope,
      small: values.small,
      apps: values.apps === undefined ? undefined : parseApps(values.apps),
      languages: values.languages === undefined ? undefined : parseLanguages(values.languages),
      desktop: values.desktop,
      example: values.example,
      env: values.env,
      install: values.install,
      git: values.git,
      template: values.template,
      here: values.here,
      dryRun: values['dry-run'],
      yes: values.yes,
    },
  };
}

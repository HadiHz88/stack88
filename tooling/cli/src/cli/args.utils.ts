import { parseArgs } from 'node:util';

import { API_DOMAIN_GENERATOR, GENERATE_COMMAND } from './cli.constants.js';
import { CliError } from './cli.error.js';
import type { CliCommand } from './cli.types.js';

function readArgs(argv: readonly string[]) {
  try {
    return parseArgs({
      args: [...argv],
      allowPositionals: true,
      allowNegative: true,
      options: {
        entity: { type: 'string' },
        table: { type: 'boolean' },
        owned: { type: 'boolean' },
        'dry-run': { type: 'boolean', default: false },
        yes: { type: 'boolean', short: 'y', default: false },
        help: { type: 'boolean', short: 'h', default: false },
      },
    });
  } catch (error: unknown) {
    throw new CliError(error instanceof Error ? error.message : String(error));
  }
}

function withTable(table: boolean | undefined, owned: boolean | undefined): boolean | undefined {
  if (owned !== true) {
    return table;
  }
  if (table === false) {
    throw new CliError('--owned needs the table that --no-table skips.');
  }

  return true;
}

export function parseCommand(argv: readonly string[]): CliCommand {
  const { values, positionals } = readArgs(argv);
  const [command, generator, name, ...extra] = positionals;

  if (values.help || command === undefined || command === 'help') {
    return { kind: 'help' };
  }
  if (command !== GENERATE_COMMAND) {
    throw new CliError(`Unknown command "${command}". Run kit --help to see what is available.`);
  }
  if (generator !== API_DOMAIN_GENERATOR) {
    throw new CliError(
      `Unknown generator "${generator ?? ''}". Available: ${API_DOMAIN_GENERATOR}.`,
    );
  }
  if (extra.length > 0) {
    throw new CliError(`Unexpected arguments: ${extra.join(' ')}.`);
  }

  return {
    kind: 'generate-api-domain',
    args: {
      name,
      entity: values.entity,
      table: withTable(values.table, values.owned),
      owned: values.owned,
      dryRun: values['dry-run'],
      yes: values.yes,
    },
  };
}

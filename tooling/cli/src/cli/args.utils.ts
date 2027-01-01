import { parseArgs } from 'node:util';

import { API_DOMAIN_GENERATOR, GENERATE_COMMAND, WEB_FEATURE_GENERATOR } from './cli.constants.js';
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

function assertGenerator(command: string, generator: string | undefined): void {
  if (command !== GENERATE_COMMAND) {
    throw new CliError(`Unknown command "${command}". Run kit --help to see what is available.`);
  }
  if (generator !== API_DOMAIN_GENERATOR && generator !== WEB_FEATURE_GENERATOR) {
    throw new CliError(
      `Unknown generator "${generator ?? ''}". Available: ${API_DOMAIN_GENERATOR}, ${WEB_FEATURE_GENERATOR}.`,
    );
  }
}

export function parseCommand(argv: readonly string[]): CliCommand {
  const { values, positionals } = readArgs(argv);
  const [command, generator, name, ...extra] = positionals;

  if (values.help || command === undefined || command === 'help') {
    return { kind: 'help' };
  }
  assertGenerator(command, generator);
  if (extra.length > 0) {
    throw new CliError(`Unexpected arguments: ${extra.join(' ')}.`);
  }

  const { entity, table, owned, 'dry-run': dryRun, yes } = values;
  const args = { name, entity, dryRun, yes };

  if (generator === API_DOMAIN_GENERATOR) {
    return {
      kind: 'generate-api-domain',
      args: { ...args, table: withTable(table, owned), owned },
    };
  }
  if (table !== undefined || owned !== undefined) {
    throw new CliError(`--table and --owned belong to ${API_DOMAIN_GENERATOR}.`);
  }

  return { kind: 'generate-web-feature', args };
}

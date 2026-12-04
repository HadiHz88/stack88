import { describe, expect, it } from 'vitest';

import { parseCommand } from './args.utils.js';
import { CliError } from './cli.error.js';

describe('parseCommand', () => {
  it('shows help without a command or with --help', () => {
    expect(parseCommand([])).toEqual({ kind: 'help' });
    expect(parseCommand(['generate', 'api-domain', '--help'])).toEqual({ kind: 'help' });
  });

  it('reads every api-domain flag', () => {
    expect(
      parseCommand([
        'generate',
        'api-domain',
        'news',
        '--entity',
        'story',
        '--table',
        '--dry-run',
        '-y',
      ]),
    ).toEqual({
      kind: 'generate-api-domain',
      args: { name: 'news', entity: 'story', table: true, dryRun: true, yes: true },
    });
  });

  it('leaves the name and table undecided so the user can be asked', () => {
    expect(parseCommand(['generate', 'api-domain'])).toEqual({
      kind: 'generate-api-domain',
      args: { name: undefined, entity: undefined, table: undefined, dryRun: false, yes: false },
    });
  });

  it('accepts --no-table', () => {
    expect(parseCommand(['generate', 'api-domain', 'posts', '--no-table'])).toMatchObject({
      args: { table: false },
    });
  });

  it.each([
    [['deploy']],
    [['generate', 'web-feature']],
    [['generate', 'api-domain', 'posts', 'extra']],
    [['generate', 'api-domain', '--unknown']],
  ])('rejects %j', (argv) => {
    expect(() => parseCommand(argv)).toThrow(CliError);
  });
});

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
      args: {
        name: 'news',
        entity: 'story',
        table: true,
        owned: undefined,
        dryRun: true,
        yes: true,
      },
    });
  });

  it('leaves the name, table and owner undecided so the user can be asked', () => {
    expect(parseCommand(['generate', 'api-domain'])).toEqual({
      kind: 'generate-api-domain',
      args: {
        name: undefined,
        entity: undefined,
        table: undefined,
        owned: undefined,
        dryRun: false,
        yes: false,
      },
    });
  });

  it('accepts --no-table', () => {
    expect(parseCommand(['generate', 'api-domain', 'posts', '--no-table'])).toMatchObject({
      args: { table: false },
    });
  });

  it('takes --owned to mean a table too', () => {
    expect(parseCommand(['generate', 'api-domain', 'posts', '--owned'])).toMatchObject({
      args: { table: true, owned: true },
    });
  });

  it('reads the web-feature flags', () => {
    expect(parseCommand(['generate', 'web-feature', 'news', '--entity', 'story', '-y'])).toEqual({
      kind: 'generate-web-feature',
      args: { name: 'news', entity: 'story', dryRun: false, yes: true },
    });
  });

  it.each([
    [['deploy']],
    [['generate', 'mobile-screen']],
    [['generate', 'web-feature', 'posts', '--owned']],
    [['generate', 'api-domain', 'posts', 'extra']],
    [['generate', 'api-domain', '--unknown']],
    [['generate', 'api-domain', 'posts', '--owned', '--no-table']],
  ])('rejects %j', (argv) => {
    expect(() => parseCommand(argv)).toThrow(CliError);
  });
});

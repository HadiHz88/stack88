import { parseCommand } from './cli/args.utils.js';
import { USAGE } from './cli/cli.constants.js';
import { generateApiDomain } from './commands/generate-api-domain.js';
import { generateWebFeature } from './commands/generate-web-feature.js';
import { ErrorMessage } from './ui/components/ErrorMessage.js';
import { print } from './ui/terminal.js';

async function run(argv: readonly string[]): Promise<void> {
  const command = parseCommand(argv);

  switch (command.kind) {
    case 'help': {
      process.stdout.write(USAGE);
      return;
    }
    case 'generate-api-domain': {
      await generateApiDomain(command.args, process.stdin.isTTY);
      return;
    }
    case 'generate-web-feature': {
      await generateWebFeature(command.args, process.stdin.isTTY);
      return;
    }
  }
}

try {
  await run(process.argv.slice(2));
} catch (error: unknown) {
  print(<ErrorMessage error={error} />, process.stderr);
  process.exitCode = 1;
}

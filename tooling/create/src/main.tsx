import { parseCommand } from './cli/args.utils.js';
import { USAGE } from './cli/cli.constants.js';
import { createProject } from './commands/create-project.js';
import { ErrorMessage } from './ui/components/ErrorMessage.js';
import { print } from './ui/terminal.js';

try {
  const command = parseCommand(process.argv.slice(2));
  if (command.kind === 'help') {
    process.stdout.write(USAGE);
  } else {
    await createProject(command.args, process.stdin.isTTY);
  }
} catch (error: unknown) {
  print(<ErrorMessage error={error} />, process.stderr);
  process.exitCode = 1;
}

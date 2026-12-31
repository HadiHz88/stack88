import { Text } from 'ink';

import { CliError } from '../../cli/cli.error.js';

type ErrorMessageProps = {
  readonly error: unknown;
};

export function ErrorMessage({ error }: ErrorMessageProps) {
  if (error instanceof CliError) {
    return <Text color="red">{error.message}</Text>;
  }

  return (
    <Text color="red">
      {error instanceof Error ? (error.stack ?? error.message) : String(error)}
    </Text>
  );
}

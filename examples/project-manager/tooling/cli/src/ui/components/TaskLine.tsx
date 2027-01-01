import { Text } from 'ink';

import type { TaskState } from '../ui.types.js';
import { formatDuration } from '../ui.utils.js';
import { Spinner } from './Spinner.js';

type TaskLineProps = {
  readonly label: string;
  readonly state: TaskState;
  readonly elapsedMs?: number;
};

export function TaskLine({ label, state, elapsedMs }: TaskLineProps) {
  return (
    <Text>
      {state === 'running' ? <Spinner /> : null}
      {state === 'done' ? <Text color="green">✔</Text> : null}
      {state === 'failed' ? <Text color="red">✖</Text> : null} {label}
      {elapsedMs === undefined ? null : <Text dimColor> {formatDuration(elapsedMs)}</Text>}
    </Text>
  );
}

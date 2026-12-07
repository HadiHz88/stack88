import { Box, Text } from 'ink';

import { installShare } from '../../setup/install.utils.js';
import type { InstallProgress } from '../../setup/setup.types.js';
import type { TaskState } from '../ui.types.js';
import { ProgressBar } from './ProgressBar.js';
import { TaskLine } from './TaskLine.js';

type InstallStatusProps = {
  readonly progress: InstallProgress;
  readonly state: TaskState;
  readonly elapsedMs?: number;
};

export function InstallStatus({ progress, state, elapsedMs }: InstallStatusProps) {
  const share = installShare(progress);
  const label =
    state === 'done'
      ? `Installed ${String(progress.imported)} packages`
      : 'Installing dependencies';

  return (
    <Box flexDirection="column">
      <TaskLine label={label} state={state} elapsedMs={elapsedMs} />
      {state === 'running' && share !== undefined ? (
        <Text>
          {'  '}
          <ProgressBar share={share} />
        </Text>
      ) : null}
      {progress.imported > 0 ? (
        <Text dimColor>
          {'  '}
          {progress.reused} reused · {progress.downloaded} downloaded
          {state === 'running' ? ` · ${String(progress.imported)} linked` : ''}
        </Text>
      ) : null}
    </Box>
  );
}

import { Text } from 'ink';

import { ACCENT_COLOR, PROGRESS_BAR_WIDTH } from '../ui.constants.js';
import { formatPercent } from '../ui.utils.js';

type ProgressBarProps = {
  readonly share: number;
};

export function ProgressBar({ share }: ProgressBarProps) {
  const filled = Math.round(share * PROGRESS_BAR_WIDTH);

  return (
    <Text>
      <Text color={ACCENT_COLOR}>{'█'.repeat(filled)}</Text>
      <Text dimColor>{'░'.repeat(PROGRESS_BAR_WIDTH - filled)}</Text> {formatPercent(share)}
    </Text>
  );
}

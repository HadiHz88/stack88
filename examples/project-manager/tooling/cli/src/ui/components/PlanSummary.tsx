import { Box, Text } from 'ink';

import type { FilePlan } from '../../files/file-plan.types.js';
import { ACTION_COLORS, ACTION_LABELS } from '../ui.constants.js';

type PlanSummaryProps = {
  readonly plan: FilePlan;
  readonly dryRun: boolean;
};

export function PlanSummary({ plan, dryRun }: PlanSummaryProps) {
  return (
    <Box flexDirection="column" marginTop={1}>
      <Text bold>{dryRun ? 'Dry run, nothing written. Would change:' : 'Files:'}</Text>
      {plan.map((change) => (
        <Text key={change.path}>
          {'  '}
          <Text color={ACTION_COLORS[change.action]}>{ACTION_LABELS[change.action]}</Text>{' '}
          {change.path}
        </Text>
      ))}
    </Box>
  );
}

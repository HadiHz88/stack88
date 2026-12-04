import { Box, Text } from 'ink';

import type { SetupReport } from '../../setup/setup.types.js';
import type { TransformReport } from '../../transforms/transforms.types.js';
import { GIT_OUTCOMES } from '../ui.constants.js';
import { TitledList } from './TitledList.js';

type ScaffoldReportProps = {
  readonly report: TransformReport;
  readonly setup: SetupReport | undefined;
};

export function ScaffoldReport({ report, setup }: ScaffoldReportProps) {
  return (
    <Box flexDirection="column" marginTop={1}>
      <TitledList title="Removed" items={report.removed} />
      <TitledList title="Edited" items={report.edited} />
      <Text>Renamed the project in {report.renamed} files.</Text>
      <TitledList title="Wrote" items={setup?.envFiles ?? []} />
      {setup?.git ? <Text>{GIT_OUTCOMES[setup.git]}</Text> : null}
      <TitledList
        title="These docs still mention a dropped app; trim them when you are ready:"
        items={report.docsMentioningDropped}
      />
    </Box>
  );
}

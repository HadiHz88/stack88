import { Text } from 'ink';

import { PROJECT_NODE_MAJOR } from '../../project/project.constants.js';

type NodeWarningProps = {
  readonly version: string;
};

export function NodeWarning({ version }: NodeWarningProps) {
  return (
    <Text color="yellow">
      The project needs Node {PROJECT_NODE_MAJOR} and this is Node {version}. The files can be
      written now; switch before you install or run it.
    </Text>
  );
}

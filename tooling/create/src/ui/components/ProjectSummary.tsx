import { Box, Text } from 'ink';

import type { ProjectOptions, SetupOptions } from '../../project/project.types.js';
import { describeStart, droppedApps } from '../../project/project.utils.js';

type ProjectSummaryProps = {
  readonly target: string;
  readonly project: ProjectOptions;
  readonly setup: SetupOptions;
  readonly template: string;
};

export function ProjectSummary({ target, project, setup, template }: ProjectSummaryProps) {
  const dropped = droppedApps(project.apps);
  const steps = [setup.env && '.env files', setup.install && 'pnpm install', setup.git && 'git'];

  return (
    <Box flexDirection="column" marginTop={1}>
      <Text bold>{target}</Text>
      <Text>
        {'  '}name {project.name}, shown as {project.title}, scope {project.scope}, from {template}
      </Text>
      <Text>
        {'  '}keeps <Text color="green">{project.apps.join(', ')}</Text>
        {dropped.length > 0 ? <Text dimColor>, drops {dropped.join(', ')}</Text> : null}
      </Text>
      <Text>
        {'  '}
        {describeStart(project.small)}
      </Text>
      <Text>
        {'  '}languages {project.languages.join(', ')}
      </Text>
      {project.apps.includes('web') ? (
        <Text>
          {'  '}desktop shell {project.desktop ? 'kept' : 'dropped'}
        </Text>
      ) : null}
      {project.apps.includes('api') ? (
        <Text>
          {'  '}posts example {project.example ? 'included' : 'left out'}
        </Text>
      ) : null}
      <Text>
        {'  '}then {steps.filter(Boolean).join(', ') || 'nothing else'}
      </Text>
    </Box>
  );
}

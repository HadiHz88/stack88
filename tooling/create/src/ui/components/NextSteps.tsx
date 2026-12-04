import { Box, Text } from 'ink';

type NextStepsProps = {
  readonly steps: readonly string[];
};

export function NextSteps({ steps }: NextStepsProps) {
  return (
    <Box flexDirection="column" marginTop={1}>
      <Text color="green" bold>
        Ready. Next:
      </Text>
      {steps.map((step) => (
        <Text key={step}>
          {'  '}
          {step}
        </Text>
      ))}
    </Box>
  );
}

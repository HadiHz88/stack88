import { Box, Text } from 'ink';

type TitledListProps = {
  readonly title: string;
  readonly items: readonly string[];
};

export function TitledList({ title, items }: TitledListProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <Box flexDirection="column">
      <Text bold>{title}</Text>
      {items.map((item) => (
        <Text key={item}>
          {'  '}
          {item}
        </Text>
      ))}
    </Box>
  );
}

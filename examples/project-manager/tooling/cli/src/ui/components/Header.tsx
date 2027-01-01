import { Text } from 'ink';

import { ACCENT_COLOR } from '../ui.constants.js';

type HeaderProps = {
  readonly title: string;
  readonly detail: string;
};

export function Header({ title, detail }: HeaderProps) {
  return (
    <Text>
      <Text color={ACCENT_COLOR}>◆ </Text>
      <Text bold>{title}</Text>
      <Text dimColor> {detail}</Text>
    </Text>
  );
}

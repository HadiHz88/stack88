import { Box, Text, useApp, useInput } from 'ink';
import { useEffect, useState } from 'react';

import { ACCENT_COLOR } from '../ui.constants.js';

type Choice<T extends string> = {
  readonly value: T;
  readonly hint: string;
};

type MultiSelectPromptProps<T extends string> = {
  readonly label: string;
  readonly choices: readonly Choice<T>[];
  readonly onSubmit: (values: T[]) => void;
};

export function MultiSelectPrompt<T extends string>({
  label,
  choices,
  onSubmit,
}: MultiSelectPromptProps<T>) {
  const { exit } = useApp();
  const [cursor, setCursor] = useState(0);
  const [selected, setSelected] = useState<readonly T[]>(choices.map((choice) => choice.value));
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (submitted) {
      exit();
    }
  }, [submitted, exit]);

  useInput(
    (input, key) => {
      const current = choices[cursor]?.value;
      if (key.upArrow || key.downArrow) {
        const step = key.upArrow ? -1 : 1;
        setCursor((index) => (index + step + choices.length) % choices.length);
      } else if (input === ' ' && current !== undefined) {
        setSelected((values) =>
          values.includes(current)
            ? values.filter((value) => value !== current)
            : [...values, current],
        );
      } else if (key.return && selected.length > 0) {
        onSubmit(choices.map((choice) => choice.value).filter((value) => selected.includes(value)));
        setSubmitted(true);
      }
    },
    { isActive: !submitted },
  );

  return (
    <Box flexDirection="column">
      <Text>
        <Text color={ACCENT_COLOR}>? </Text>
        <Text bold>{label} </Text>
        {submitted ? <Text color={ACCENT_COLOR}>{selected.join(', ')}</Text> : null}
      </Text>
      {submitted
        ? null
        : choices.map((choice, index) => (
            <Text key={choice.value}>
              <Text color={ACCENT_COLOR}>{index === cursor ? '❯ ' : '  '}</Text>
              <Text color={selected.includes(choice.value) ? 'green' : undefined}>
                {selected.includes(choice.value) ? '◉ ' : '◯ '}
                {choice.value}
              </Text>
              <Text dimColor> {choice.hint}</Text>
            </Text>
          ))}
      {submitted || selected.length > 0 ? null : <Text color="red">Keep at least one app.</Text>}
    </Box>
  );
}

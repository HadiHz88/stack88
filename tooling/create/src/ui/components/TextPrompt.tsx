import { Box, Text, useApp, useInput } from 'ink';
import { useEffect, useState } from 'react';

type TextPromptProps = {
  readonly label: string;
  readonly initialValue: string;
  readonly validate: (value: string) => string | undefined;
  readonly onSubmit: (value: string) => void;
};

export function TextPrompt({ label, initialValue, validate, onSubmit }: TextPromptProps) {
  const { exit } = useApp();
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState<string>();
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (submitted) {
      exit();
    }
  }, [submitted, exit]);

  useInput(
    (input, key) => {
      if (key.return) {
        const problem = validate(value);
        setError(problem);
        if (problem === undefined) {
          onSubmit(value);
          setSubmitted(true);
        }
      } else if (key.backspace || key.delete) {
        setError(undefined);
        setValue((current) => current.slice(0, -1));
      } else if (!key.ctrl && !key.meta) {
        setError(undefined);
        setValue((current) => current + input);
      }
    },
    { isActive: !submitted },
  );

  return (
    <Box flexDirection="column">
      <Text>
        <Text color="cyan">? </Text>
        <Text bold>{label} </Text>
        <Text color={submitted ? 'cyan' : undefined}>{value}</Text>
        {submitted ? null : <Text inverse> </Text>}
      </Text>
      {error === undefined ? null : <Text color="red">{error}</Text>}
    </Box>
  );
}

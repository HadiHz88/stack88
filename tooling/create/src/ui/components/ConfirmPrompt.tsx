import { Text, useApp, useInput } from 'ink';
import { useEffect, useState } from 'react';

type ConfirmPromptProps = {
  readonly label: string;
  readonly defaultValue: boolean;
  readonly onAnswer: (value: boolean) => void;
};

export function ConfirmPrompt({ label, defaultValue, onAnswer }: ConfirmPromptProps) {
  const { exit } = useApp();
  const [answer, setAnswer] = useState<boolean>();

  useEffect(() => {
    if (answer !== undefined) {
      exit();
    }
  }, [answer, exit]);

  useInput(
    (input, key) => {
      const choice = key.return ? defaultValue : { y: true, n: false }[input.toLowerCase()];
      if (choice !== undefined) {
        onAnswer(choice);
        setAnswer(choice);
      }
    },
    { isActive: answer === undefined },
  );

  return (
    <Text>
      <Text color="cyan">? </Text>
      <Text bold>{label} </Text>
      {answer === undefined ? (
        <Text dimColor>{defaultValue ? '(Y/n)' : '(y/N)'}</Text>
      ) : (
        <Text color="cyan">{answer ? 'Yes' : 'No'}</Text>
      )}
    </Text>
  );
}

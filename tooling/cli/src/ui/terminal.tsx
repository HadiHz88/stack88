import { render, renderToString } from 'ink';
import type { ReactElement } from 'react';

import { CliError } from '../cli/cli.error.js';
import { ConfirmPrompt } from './components/ConfirmPrompt.js';
import { TextPrompt } from './components/TextPrompt.js';

export function print(element: ReactElement, stream: NodeJS.WriteStream = process.stdout): void {
  const columns = stream.columns > 0 ? stream.columns : undefined;

  stream.write(`${renderToString(element, { columns })}\n`);
}

export async function askText(
  label: string,
  validate: (value: string) => string | undefined,
): Promise<string> {
  const answer: { value?: string } = {};
  const instance = render(
    <TextPrompt
      label={label}
      validate={validate}
      onSubmit={(value) => {
        answer.value = value;
      }}
    />,
  );
  await instance.waitUntilExit();

  if (answer.value === undefined) {
    throw new CliError('Cancelled.');
  }
  return answer.value;
}

export async function askConfirm(label: string, defaultValue: boolean): Promise<boolean> {
  const answer: { value?: boolean } = {};
  const instance = render(
    <ConfirmPrompt
      label={label}
      defaultValue={defaultValue}
      onAnswer={(value) => {
        answer.value = value;
      }}
    />,
  );
  await instance.waitUntilExit();

  if (answer.value === undefined) {
    throw new CliError('Cancelled.');
  }
  return answer.value;
}

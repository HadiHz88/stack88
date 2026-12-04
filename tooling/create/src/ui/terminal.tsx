import { render, renderToString } from 'ink';
import type { ReactElement } from 'react';

import { CliError } from '../cli/cli.error.js';
import { ConfirmPrompt } from './components/ConfirmPrompt.js';
import { MultiSelectPrompt } from './components/MultiSelectPrompt.js';
import { TextPrompt } from './components/TextPrompt.js';

export function print(element: ReactElement, stream: NodeJS.WriteStream = process.stdout): void {
  const columns = stream.columns > 0 ? stream.columns : undefined;

  stream.write(`${renderToString(element, { columns })}\n`);
}

async function ask<T>(prompt: (answer: (value: T) => void) => ReactElement): Promise<T> {
  const result: { value?: T; answered: boolean } = { answered: false };
  const instance = render(
    prompt((value) => {
      result.value = value;
      result.answered = true;
    }),
  );
  await instance.waitUntilExit();

  if (!result.answered || result.value === undefined) {
    throw new CliError('Cancelled.');
  }
  return result.value;
}

export function askText(
  label: string,
  validate: (value: string) => string | undefined,
  initialValue = '',
): Promise<string> {
  return ask<string>((answer) => (
    <TextPrompt label={label} initialValue={initialValue} validate={validate} onSubmit={answer} />
  ));
}

export function askConfirm(label: string, defaultValue: boolean): Promise<boolean> {
  return ask<boolean>((answer) => (
    <ConfirmPrompt label={label} defaultValue={defaultValue} onAnswer={answer} />
  ));
}

export function askMany<T extends string>(
  label: string,
  choices: readonly { value: T; hint: string }[],
): Promise<T[]> {
  return ask<T[]>((answer) => (
    <MultiSelectPrompt label={label} choices={choices} onSubmit={answer} />
  ));
}

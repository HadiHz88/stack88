import { render, renderToString } from 'ink';
import type { ReactElement } from 'react';

import { CliError } from '../cli/cli.error.js';
import { ConfirmPrompt } from './components/ConfirmPrompt.js';
import { TaskLine } from './components/TaskLine.js';
import { TextPrompt } from './components/TextPrompt.js';

export function print(element: ReactElement, stream: NodeJS.WriteStream = process.stdout): void {
  const columns = stream.columns > 0 ? stream.columns : undefined;

  stream.write(`${renderToString(element, { columns })}\n`);
}

function isMethod(value: unknown): value is (...args: unknown[]) => unknown {
  return typeof value === 'function';
}

// Ink turns raw mode off whenever a prompt unmounts, so a key pressed before the next prompt
// mounts reaches a cooked terminal: echoed, Enter read as a line feed, a lone letter held back
// until a newline. Prompts share one raw-mode stretch instead, which releaseInput() ends.
function holdInput(stdin: NodeJS.ReadStream): NodeJS.ReadStream {
  if (stdin.isTTY && !stdin.isRaw) {
    stdin.setRawMode(true);
  }

  return new Proxy(stdin, {
    get(target, property) {
      if (property === 'setRawMode') {
        return () => target;
      }
      const value: unknown = Reflect.get(target, property, target);
      return isMethod(value) ? value.bind(target) : value;
    },
  });
}

export function releaseInput(stdin: NodeJS.ReadStream = process.stdin): void {
  if (stdin.isTTY && stdin.isRaw) {
    stdin.setRawMode(false);
  }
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
    { stdin: holdInput(process.stdin) },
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
    { stdin: holdInput(process.stdin) },
  );
  await instance.waitUntilExit();

  if (answer.value === undefined) {
    throw new CliError('Cancelled.');
  }
  return answer.value;
}

export async function task<T>(label: string, work: () => Promise<T>): Promise<T> {
  const started = performance.now();
  const instance = render(<TaskLine label={label} state="running" />);
  try {
    const result = await work();
    instance.rerender(
      <TaskLine label={label} state="done" elapsedMs={performance.now() - started} />,
    );
    return result;
  } catch (error: unknown) {
    instance.rerender(<TaskLine label={label} state="failed" />);
    throw error;
  } finally {
    instance.unmount();
    await instance.waitUntilExit();
  }
}

import { execFile, spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { promisify } from 'node:util';

import { CliError } from '../cli/cli.error.js';

const exec = promisify(execFile);

export function stream(
  command: string,
  args: readonly string[],
  cwd: string,
  onLine: (line: string) => void,
): Promise<number> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'] });
    createInterface({ input: child.stdout }).on('line', onLine);
    createInterface({ input: child.stderr }).on('line', onLine);
    child.on('error', (error) => {
      reject(new CliError(`Could not run ${command}: ${error.message}`));
    });
    child.on('close', (code) => {
      resolve(code ?? 1);
    });
  });
}

export async function run(command: string, args: readonly string[], cwd: string): Promise<void> {
  const output: string[] = [];
  const code = await stream(command, args, cwd, (line) => output.push(line));
  if (code !== 0) {
    throw new CliError(
      [`${command} ${args.join(' ')} exited with code ${String(code)}.`, ...output].join('\n'),
    );
  }
}

export async function succeeds(
  command: string,
  args: readonly string[],
  cwd: string,
): Promise<boolean> {
  try {
    await exec(command, [...args], { cwd });
    return true;
  } catch {
    return false;
  }
}

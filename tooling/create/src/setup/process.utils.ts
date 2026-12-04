import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';

import { CliError } from '../cli/cli.error.js';

const exec = promisify(execFile);

export function run(command: string, args: readonly string[], cwd: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, stdio: 'inherit' });
    child.on('error', (error) => {
      reject(new CliError(`Could not run ${command}: ${error.message}`));
    });
    child.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new CliError(`${command} ${args.join(' ')} exited with code ${String(code)}.`));
      }
    });
  });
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

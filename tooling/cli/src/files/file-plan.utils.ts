import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { format, resolveConfig } from 'prettier';

import { CliError } from '../cli/cli.error.js';
import type { FileChange, FilePlan, GeneratedFile } from './file-plan.types.js';

export async function pathExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

export async function assertAbsent(root: string, files: readonly GeneratedFile[]): Promise<void> {
  const paths = files.map((file) => file.path);
  const checks = await Promise.all(paths.map((path) => pathExists(join(root, path))));
  const taken = paths.filter((_, index) => checks[index]);

  if (taken.length > 0) {
    throw new CliError(`These files already exist:\n  ${taken.join('\n  ')}`);
  }
}

export function asCreates(files: readonly GeneratedFile[]): FilePlan {
  return files.map((file) => ({ ...file, action: 'create' }));
}

export async function readSource(root: string, path: string): Promise<string> {
  try {
    return await readFile(join(root, path), 'utf8');
  } catch {
    throw new CliError(`${path} is missing. This generator expects it to exist.`);
  }
}

async function formatChange(root: string, change: FileChange): Promise<FileChange> {
  const filepath = join(root, change.path);
  const options = await resolveConfig(filepath);

  return { ...change, content: await format(change.content, { ...options, filepath }) };
}

export function formatPlan(root: string, plan: FilePlan): Promise<FilePlan> {
  return Promise.all(plan.map((change) => formatChange(root, change)));
}

export async function applyPlan(root: string, plan: FilePlan): Promise<void> {
  for (const change of plan) {
    const target = join(root, change.path);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, change.content, 'utf8');
  }
}

import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

import { CliError } from '../cli/cli.error.js';
import { pathExists } from '../files/file-plan.utils.js';
import { SCOPE_SOURCE_MANIFEST, WORKSPACE_MARKER } from './workspace.constants.js';
import type { Workspace } from './workspace.types.js';

async function findWorkspaceRoot(from: string): Promise<string> {
  let current = from;

  while (!(await pathExists(join(current, WORKSPACE_MARKER)))) {
    const parent = dirname(current);
    if (parent === current) {
      throw new CliError(`No ${WORKSPACE_MARKER} found above ${from}. Run kit inside the repo.`);
    }
    current = parent;
  }

  return current;
}

function scopeOf(manifest: unknown): string | undefined {
  if (typeof manifest !== 'object' || manifest === null || !('name' in manifest)) {
    return undefined;
  }
  const { name } = manifest;

  return typeof name === 'string' && name.startsWith('@') ? name.split('/')[0] : undefined;
}

async function readScope(root: string): Promise<string> {
  const path = join(root, SCOPE_SOURCE_MANIFEST);
  if (!(await pathExists(path))) {
    throw new CliError(`${SCOPE_SOURCE_MANIFEST} is missing, so the package scope is unknown.`);
  }

  const manifest: unknown = JSON.parse(await readFile(path, 'utf8'));
  const scope = scopeOf(manifest);
  if (scope === undefined) {
    throw new CliError(`${SCOPE_SOURCE_MANIFEST} has no scoped "name" such as @acme/schemas.`);
  }

  return scope;
}

export async function resolveWorkspace(from: string): Promise<Workspace> {
  const root = await findWorkspaceRoot(from);

  return { root, scope: await readScope(root) };
}

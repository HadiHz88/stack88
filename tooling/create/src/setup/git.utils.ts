import { exists } from '../transforms/tree.utils.js';
import { run, succeeds } from './process.utils.js';
import type { GitOutcome } from './setup.types.js';

export function isInsideRepository(directory: string): Promise<boolean> {
  return succeeds('git', ['rev-parse', '--show-toplevel'], directory);
}

export async function initRepository(root: string): Promise<boolean> {
  if (await exists(root, '.git')) {
    return false;
  }

  await run('git', ['init', '--quiet'], root);
  return true;
}

export async function commitStartingPoint(
  root: string,
  templateRef: string,
  lockfileInStep: () => Promise<boolean>,
): Promise<GitOutcome> {
  if (!(await succeeds('git', ['config', 'user.email'], root))) {
    return 'initialized';
  }
  if (!(await lockfileInStep())) {
    return 'stale-lockfile';
  }

  await run('git', ['add', '--all'], root);
  // The pre-commit hook would format and lint every file of the template it was made from.
  await run(
    'git',
    ['commit', '--quiet', '--no-verify', '-m', `chore: start from stack88 ${templateRef}`],
    root,
  );

  return 'committed';
}

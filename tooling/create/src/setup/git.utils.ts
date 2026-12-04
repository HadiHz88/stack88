import { exists } from '../transforms/tree.utils.js';
import { run, succeeds } from './process.utils.js';
import type { GitOutcome } from './setup.types.js';

export async function initRepository(root: string, templateRef: string): Promise<GitOutcome> {
  if (await exists(root, '.git')) {
    return 'existing-repository';
  }

  await run('git', ['init', '--quiet'], root);
  if (!(await succeeds('git', ['config', 'user.email'], root))) {
    return 'initialized';
  }

  await run('git', ['add', '--all'], root);
  await run(
    'git',
    ['commit', '--quiet', '-m', `chore: start from monostack-kit ${templateRef}`],
    root,
  );

  return 'committed';
}

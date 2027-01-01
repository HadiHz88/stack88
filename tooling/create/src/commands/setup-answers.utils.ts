import type { CreateArgs } from '../cli/cli.types.js';
import type { SetupOptions } from '../project/project.types.js';
import { askConfirm } from '../ui/terminal.js';
import { answer } from './answer.utils.js';

export async function collectSetup(
  args: CreateArgs,
  prompting: boolean,
  hasRepository: boolean,
  insideRepository: boolean,
): Promise<SetupOptions> {
  const env = await answer(
    args.env,
    prompting,
    () => askConfirm('Write .env files with a fresh auth secret?', true),
    false,
  );
  const install = await answer(
    args.install,
    prompting,
    () => askConfirm('Install dependencies with pnpm?', true),
    false,
  );
  const git =
    !hasRepository &&
    (await answer(
      args.git,
      prompting,
      () =>
        insideRepository
          ? askConfirm('This is inside a git repository. Create another one here?', false)
          : askConfirm('Initialize git and commit?', true),
      false,
    ));

  return { env, install, git };
}

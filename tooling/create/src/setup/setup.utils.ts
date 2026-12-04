import type { ProjectOptions, SetupOptions } from '../project/project.types.js';
import { writeEnvFiles } from './env.utils.js';
import { initRepository } from './git.utils.js';
import { run } from './process.utils.js';
import type { SetupReport } from './setup.types.js';

export async function setUp(
  root: string,
  project: ProjectOptions,
  setup: SetupOptions,
  templateRef: string,
): Promise<SetupReport> {
  const envFiles = setup.env ? await writeEnvFiles(root, project.apps) : [];
  if (setup.install) {
    await run('pnpm', ['install'], root);
  }
  const git = setup.git ? await initRepository(root, templateRef) : undefined;

  return { envFiles, installed: setup.install, git };
}

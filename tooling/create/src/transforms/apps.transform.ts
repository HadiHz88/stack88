import { APP_DIRECTORIES } from '../project/project.constants.js';
import type { AppName } from '../project/project.types.js';
import { API_ONLY_PATHS, DEPENDABOT_MOBILE_SNIPPET, LAUNCH_FILE } from './apps.constants.js';
import { dropBrowserTests } from './browser-tests.transform.js';
import {
  editDepcruiseTsconfig,
  editKnip,
  editLaunch,
  editPrettierrc,
  editRootPackage,
  editTurbo,
} from './json-configs.transform.js';
import { DEPENDABOT_CONFIG } from './template-only.constants.js';
import { editCiWorkflow, editWorkspaceYaml } from './text-configs.transform.js';
import { editText, removeIfPresent, replaceOnce } from './tree.utils.js';

async function removeApps(root: string, dropped: readonly AppName[]): Promise<string[]> {
  const paths = [
    ...dropped.map((app) => APP_DIRECTORIES[app]),
    ...(dropped.includes('api') ? API_ONLY_PATHS : []),
  ];
  const removed = await Promise.all(paths.map((path) => removeIfPresent(root, path)));

  return paths.filter((_, index) => removed[index]);
}

export async function dropApps(
  root: string,
  dropped: readonly AppName[],
): Promise<{ removed: string[]; edited: string[] }> {
  if (dropped.length === 0) {
    return { removed: [], edited: [] };
  }

  const removed = await removeApps(root, dropped);
  if (dropped.includes('api') || dropped.includes('web')) {
    removed.push(...(await dropBrowserTests(root, dropped)));
  }
  await editKnip(root, dropped);
  await editDepcruiseTsconfig(root, dropped);
  await editPrettierrc(root, dropped);
  await editTurbo(root, dropped);
  await editRootPackage(root, dropped);
  const edited = [
    'knip.json',
    'tsconfig.depcruise.json',
    '.prettierrc.json',
    'turbo.json',
    'package.json',
  ];

  if (await editCiWorkflow(root, dropped)) {
    edited.push('.github/workflows/ci.yml');
  }
  if (dropped.includes('mobile')) {
    await editText(root, DEPENDABOT_CONFIG, (text) =>
      replaceOnce(text, DEPENDABOT_MOBILE_SNIPPET, '    ignore:\n', DEPENDABOT_CONFIG),
    );
    edited.push(DEPENDABOT_CONFIG);
  }
  if (await editWorkspaceYaml(root, dropped)) {
    edited.push('pnpm-workspace.yaml');
  }
  if (await editLaunch(root, dropped)) {
    await removeIfPresent(root, LAUNCH_FILE);
    removed.push(LAUNCH_FILE);
  } else {
    edited.push(LAUNCH_FILE);
  }

  return { removed, edited };
}

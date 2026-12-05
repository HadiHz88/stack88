import { CliError } from '../cli/cli.error.js';
import { CI_WORKFLOW, LAUNCH_FILE } from './apps.constants.js';
import {
  ROOT_README,
  TEMPLATE_ONLY_KNIP_WORKSPACES,
  TEMPLATE_ONLY_PATHS,
  TEMPLATE_ONLY_README_BLOCK,
  WEBSITE_CI_SNIPPET,
  WEBSITE_DEPCRUISE_ALIAS,
  WEBSITE_IMPORT_ORDER,
  WEBSITE_LAUNCH_CONFIGURATION,
  WEBSITE_PRETTIER_OVERRIDE,
} from './template-only.constants.js';
import {
  asObject,
  cut,
  editJson,
  editText,
  pruneList,
  removeIfPresent,
  withoutEntries,
} from './tree.utils.js';

function withoutTemplateOnlyBlock(readme: string): string {
  if (!TEMPLATE_ONLY_README_BLOCK.test(readme)) {
    throw new CliError(`The template changed: ${ROOT_README} has no template-only block.`);
  }

  return readme.replace(TEMPLATE_ONLY_README_BLOCK, '');
}

async function removeWebsiteConfig(root: string): Promise<void> {
  await editJson(root, 'tsconfig.depcruise.json', (tsconfig) => {
    const options = asObject(
      tsconfig['compilerOptions'],
      'tsconfig.depcruise.json compilerOptions',
    );
    const paths = asObject(options['paths'], 'tsconfig.depcruise.json paths');
    delete paths[WEBSITE_DEPCRUISE_ALIAS];
  });

  await editJson(root, '.prettierrc.json', (config) => {
    pruneList(config, 'importOrder', [WEBSITE_IMPORT_ORDER]);
    config['overrides'] = withoutEntries(
      config['overrides'],
      'files',
      [WEBSITE_PRETTIER_OVERRIDE],
      'prettier overrides',
    );
  });

  await editJson(root, LAUNCH_FILE, (launch) => {
    launch['configurations'] = withoutEntries(
      launch['configurations'],
      'name',
      [WEBSITE_LAUNCH_CONFIGURATION],
      LAUNCH_FILE,
    );
  });

  await editText(root, CI_WORKFLOW, (text) => cut(text, WEBSITE_CI_SNIPPET, CI_WORKFLOW));
}

export async function removeTemplateOnly(root: string): Promise<{ removed: string[] }> {
  const present = await Promise.all(TEMPLATE_ONLY_PATHS.map((path) => removeIfPresent(root, path)));

  await editJson(root, 'knip.json', (knip) => {
    const workspaces = asObject(knip['workspaces'], 'knip.json workspaces');
    for (const workspace of TEMPLATE_ONLY_KNIP_WORKSPACES) {
      delete workspaces[workspace];
    }
  });

  await editJson(root, 'package.json', (manifest) => {
    delete manifest['version'];
  });

  await editText(root, ROOT_README, withoutTemplateOnlyBlock);
  await removeWebsiteConfig(root);

  return { removed: TEMPLATE_ONLY_PATHS.filter((_, index) => present[index]) };
}

import { CliError } from '../cli/cli.error.js';
import {
  ROOT_README,
  TEMPLATE_ONLY_KNIP_WORKSPACES,
  TEMPLATE_ONLY_PATHS,
  TEMPLATE_ONLY_README_BLOCK,
} from './template-only.constants.js';
import { asObject, editJson, editText, removeIfPresent } from './tree.utils.js';

function withoutTemplateOnlyBlock(readme: string): string {
  if (!TEMPLATE_ONLY_README_BLOCK.test(readme)) {
    throw new CliError(`The template changed: ${ROOT_README} has no template-only block.`);
  }

  return readme.replace(TEMPLATE_ONLY_README_BLOCK, '');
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

  return { removed: TEMPLATE_ONLY_PATHS.filter((_, index) => present[index]) };
}

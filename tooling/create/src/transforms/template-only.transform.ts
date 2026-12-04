import { TEMPLATE_ONLY_KNIP_WORKSPACES, TEMPLATE_ONLY_PATHS } from './template-only.constants.js';
import { asObject, editJson, removeIfPresent } from './tree.utils.js';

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

  return { removed: TEMPLATE_ONLY_PATHS.filter((_, index) => present[index]) };
}

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { CI_WORKFLOW, LAUNCH_FILE } from './apps.constants.js';
import {
  AGENTS_GUIDE,
  DEPENDABOT_CONFIG,
  DEPENDABOT_SECURITY_ENTRY_HEAD,
  DEPENDABOT_TARGET_BRANCH,
  DOCKERIGNORES,
  DOCS_CI_SNIPPET,
  DOCS_DEPCRUISE_ALIAS,
  DOCS_IMPORT_ORDER,
  DOCS_LAUNCH_CONFIGURATION,
  DOCS_PRETTIER_OVERRIDE,
  EXAMPLES_DOCKERIGNORE,
  EXAMPLES_PRETTIER_IGNORE,
  PRETTIER_IGNORE,
  ROOT_README,
  TEMPLATE_ONLY_GUIDE_EDITS,
  TEMPLATE_ONLY_KNIP_WORKSPACES,
  TEMPLATE_ONLY_PATHS,
  TEMPLATE_ONLY_README_EDITS,
  TEMPLATE_ONLY_SKILL_EDITS,
} from './template-only.constants.js';
import {
  asObject,
  cut,
  editJson,
  editText,
  pruneList,
  removeIfPresent,
  replaceOnce,
  withoutEntries,
  writeFormatted,
} from './tree.utils.js';

async function editDoc(
  root: string,
  path: string,
  edits: readonly (readonly [string | RegExp, string])[],
): Promise<void> {
  const text = await readFile(join(root, path), 'utf8');
  const edited = edits.reduce(
    (current, [snippet, replacement]) => replaceOnce(current, snippet, replacement, path),
    text,
  );
  await writeFormatted(root, path, edited);
}

async function removeDocsConfig(root: string): Promise<void> {
  await editJson(root, 'tsconfig.depcruise.json', (tsconfig) => {
    const options = asObject(
      tsconfig['compilerOptions'],
      'tsconfig.depcruise.json compilerOptions',
    );
    const paths = asObject(options['paths'], 'tsconfig.depcruise.json paths');
    delete paths[DOCS_DEPCRUISE_ALIAS];
  });

  await editJson(root, '.prettierrc.json', (config) => {
    pruneList(config, 'importOrder', [DOCS_IMPORT_ORDER]);
    config['overrides'] = withoutEntries(
      config['overrides'],
      'files',
      [DOCS_PRETTIER_OVERRIDE],
      'prettier overrides',
    );
  });

  await editJson(root, LAUNCH_FILE, (launch) => {
    launch['configurations'] = withoutEntries(
      launch['configurations'],
      'name',
      [DOCS_LAUNCH_CONFIGURATION],
      LAUNCH_FILE,
    );
  });

  await editText(root, CI_WORKFLOW, (text) => cut(text, DOCS_CI_SNIPPET, CI_WORKFLOW));
}

export async function removeTemplateOnly(root: string): Promise<{ removed: string[] }> {
  const present = await Promise.all(TEMPLATE_ONLY_PATHS.map((path) => removeIfPresent(root, path)));

  await editJson(root, 'knip.json', (knip) => {
    const workspaces = asObject(knip['workspaces'], 'knip.json workspaces');
    for (const workspace of TEMPLATE_ONLY_KNIP_WORKSPACES) {
      delete workspaces[workspace];
    }
    delete knip['ignore'];
  });

  await editJson(root, 'package.json', (manifest) => {
    delete manifest['version'];
  });

  await editDoc(root, ROOT_README, TEMPLATE_ONLY_README_EDITS);
  await editDoc(root, AGENTS_GUIDE, TEMPLATE_ONLY_GUIDE_EDITS);
  for (const [skill, edits] of Object.entries(TEMPLATE_ONLY_SKILL_EDITS)) {
    await editDoc(root, skill, edits);
  }
  await removeDocsConfig(root);
  await editText(root, PRETTIER_IGNORE, (text) =>
    cut(text, EXAMPLES_PRETTIER_IGNORE, PRETTIER_IGNORE),
  );
  for (const ignore of DOCKERIGNORES) {
    await editText(root, ignore, (text) => cut(text, EXAMPLES_DOCKERIGNORE, ignore));
  }
  await editText(root, DEPENDABOT_CONFIG, (text) =>
    cut(text, DEPENDABOT_SECURITY_ENTRY_HEAD, DEPENDABOT_CONFIG).replace(
      DEPENDABOT_TARGET_BRANCH,
      '',
    ),
  );

  return { removed: TEMPLATE_ONLY_PATHS.filter((_, index) => present[index]) };
}

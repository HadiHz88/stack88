import { readdir } from 'node:fs/promises';
import { join } from 'node:path';

import { CliError } from '../../cli/cli.error.js';
import type { FilePlan } from '../../files/file-plan.types.js';
import {
  asCreates,
  assertAbsent,
  formatPlan,
  pathExists,
  readSource,
} from '../../files/file-plan.utils.js';
import { addI18nNamespace, addNavLink } from '../../files/web-source-edit.utils.js';
import type { DomainNames } from '../../naming/naming.types.js';
import { toDomainNames } from '../../naming/naming.utils.js';
import type { Workspace } from '../../workspace/workspace.types.js';
import { CONTRACTS_SRC } from '../api-domain/api-domain.constants.js';
import {
  HEADER_NAV_PATH,
  I18N_CONSTANTS_PATH,
  LOCALES_DIR,
  WEB_SRC,
} from './web-feature.constants.js';
import { webFeatureFiles } from './web-feature.files.js';
import type { WebFeatureInput } from './web-feature.types.js';

async function assertWebApp(root: string): Promise<void> {
  if (!(await pathExists(join(root, WEB_SRC)))) {
    throw new CliError(`This project has no web app: ${WEB_SRC} is missing.`);
  }
}

async function assertOwnedApi(root: string, { domain, entity }: DomainNames): Promise<void> {
  const path = `${CONTRACTS_SRC}/${domain.kebab}.contract.ts`;
  if (!(await pathExists(join(root, path)))) {
    throw new CliError(
      `${path} is missing. Write the API first: pnpm kit generate api-domain ${domain.kebab} --owned`,
    );
  }

  const contract = await readSource(root, path);
  const schemas = [`create${entity.pascal}Schema`, `update${entity.pascal}Schema`];
  if (!schemas.every((schema) => contract.includes(schema))) {
    throw new CliError(
      `${path} does not use ${schemas.join(' and ')}, which the form needs. ` +
        'Generate the API with --owned, and pass the same --entity to both commands.',
    );
  }
}

export async function readLocales(root: string): Promise<readonly string[]> {
  const entries = await readdir(join(root, LOCALES_DIR), { withFileTypes: true });

  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .toSorted();
}

export async function planWebFeature(
  { root, scope }: Workspace,
  input: WebFeatureInput,
): Promise<FilePlan> {
  const names = toDomainNames(input, scope);
  await assertWebApp(root);
  await assertOwnedApi(root, names);

  const locales = await readLocales(root);
  const created = webFeatureFiles(names, locales);
  await assertAbsent(root, created);

  return formatPlan(root, [
    ...asCreates(created),
    {
      path: I18N_CONSTANTS_PATH,
      action: 'update',
      content: addI18nNamespace({
        path: I18N_CONSTANTS_PATH,
        source: await readSource(root, I18N_CONSTANTS_PATH),
        names,
        locales,
      }),
    },
    {
      path: HEADER_NAV_PATH,
      action: 'update',
      content: addNavLink({
        path: HEADER_NAV_PATH,
        source: await readSource(root, HEADER_NAV_PATH),
        names,
      }),
    },
  ]);
}

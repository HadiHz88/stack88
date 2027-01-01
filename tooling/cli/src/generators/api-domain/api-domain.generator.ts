import type { FileChange, FilePlan } from '../../files/file-plan.types.js';
import { assertAbsent, formatPlan, readSource } from '../../files/file-plan.utils.js';
import { addSortedExport, registerNestModule } from '../../files/source-edit.utils.js';
import type { Workspace } from '../../workspace/workspace.types.js';
import {
  APP_MODULE_PATH,
  CONTRACTS_SRC,
  DATABASE_SCHEMA_DIR,
  SCHEMAS_SRC,
} from './api-domain.constants.js';
import { apiDomainFiles } from './api-domain.files.js';
import type { ApiDomainInput, ApiDomainNames } from './api-domain.types.js';
import { toApiDomainNames } from './api-domain.utils.js';

async function schemasIndex(
  root: string,
  { entity }: ApiDomainNames,
  owned: boolean,
): Promise<FileChange> {
  const path = `${SCHEMAS_SRC}/index.ts`;
  const constants = [
    `${entity.constant}_DEFAULT_SORT`,
    `${entity.constant}_NAME_MAX_LENGTH`,
    `${entity.constant}_NAME_MIN_LENGTH`,
    `${entity.constant}_SORT_FIELDS`,
  ].join(', ');
  const schemas = [
    ...(owned ? [`create${entity.pascal}Schema`] : []),
    `${entity.camel}ListQuerySchema`,
    `${entity.camel}PageSchema`,
    ...(owned ? [`${entity.camel}ParamsSchema`] : []),
    `${entity.camel}Schema`,
    ...(owned ? [`update${entity.pascal}Schema`] : []),
  ].join(', ');
  const types = [
    ...(owned ? [`Create${entity.pascal}Input`] : []),
    entity.pascal,
    `${entity.pascal}ListQuery`,
    `${entity.pascal}Page`,
    ...(owned ? [`${entity.pascal}Params`, `Update${entity.pascal}Input`] : []),
  ].join(', ');
  const edits = [
    [`export { ${constants} } from './${entity.kebab}.constants.js';`, 'constants'],
    [`export { ${schemas} } from './${entity.kebab}.schema.js';`, 'schema'],
    [`export type { ${types} } from './${entity.kebab}.types.js';`, 'types'],
  ] as const;

  let source = await readSource(root, path);
  for (const [statement, role] of edits) {
    const specifier = `./${entity.kebab}.${role}.js`;
    source = addSortedExport({ path, source, statement, specifier });
  }

  return { path, action: 'update', content: source };
}

async function contractsIndex(root: string, { domain }: ApiDomainNames): Promise<FileChange> {
  const path = `${CONTRACTS_SRC}/index.ts`;
  const specifier = `./${domain.kebab}.contract.js`;
  const statement = `export { ${domain.camel}Contract } from '${specifier}';`;
  const source = addSortedExport({
    path,
    source: await readSource(root, path),
    statement,
    specifier,
  });

  return { path, action: 'update', content: source };
}

async function tablesIndex(root: string, { domain }: ApiDomainNames): Promise<FileChange> {
  const path = `${DATABASE_SCHEMA_DIR}/index.ts`;
  const specifier = `./${domain.kebab}.js`;
  const statement = `export { ${domain.camel} } from '${specifier}';`;
  const source = addSortedExport({
    path,
    source: await readSource(root, path),
    statement,
    specifier,
  });

  return { path, action: 'update', content: source };
}

async function appModule(root: string, { domain }: ApiDomainNames): Promise<FileChange> {
  const source = registerNestModule({
    path: APP_MODULE_PATH,
    source: await readSource(root, APP_MODULE_PATH),
    moduleName: `${domain.pascal}Module`,
    importPath: `./api/${domain.kebab}/${domain.kebab}.module.js`,
  });

  return { path: APP_MODULE_PATH, action: 'update', content: source };
}

export async function planApiDomain(
  workspace: Workspace,
  input: ApiDomainInput,
): Promise<FilePlan> {
  const { root } = workspace;
  const names = toApiDomainNames(input, workspace.scope);
  const created = apiDomainFiles(names, input);

  await assertAbsent(
    root,
    created.map((file) => file.path),
  );

  const updated = await Promise.all([
    schemasIndex(root, names, input.owned),
    contractsIndex(root, names),
    ...(input.table ? [tablesIndex(root, names)] : []),
    appModule(root, names),
  ]);
  const creates = created.map((file): FileChange => ({ ...file, action: 'create' }));

  return formatPlan(root, [...creates, ...updated]);
}

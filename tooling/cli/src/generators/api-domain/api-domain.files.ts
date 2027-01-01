import type { GeneratedFile } from '../../files/file-plan.types.js';
import type { DomainNames } from '../../naming/naming.types.js';
import {
  API_SRC,
  CONTRACTS_SRC,
  DATABASE_SCHEMA_DIR,
  SCHEMAS_SRC,
} from './api-domain.constants.js';
import type { ApiDomainOptions } from './api-domain.types.js';
import { domainContractTemplate } from './templates/contract.template.js';
import {
  domainControllerTemplate,
  domainModuleTemplate,
  domainServiceSpecTemplate,
  domainServiceTemplate,
} from './templates/nest.template.js';
import { ownedContractTemplate } from './templates/owned-contract.template.js';
import { ownedControllerTemplate } from './templates/owned-controller.template.js';
import { ownedE2eSpecTemplate } from './templates/owned-e2e.template.js';
import { ownedServiceTemplate } from './templates/owned-service.template.js';
import { ownedTableTemplate } from './templates/owned-table.template.js';
import {
  entityConstantsTemplate,
  entitySchemaSpecTemplate,
  entitySchemaTemplate,
  entityTypesTemplate,
} from './templates/schemas.template.js';
import {
  rowMapperSpecTemplate,
  rowMapperTemplate,
  rowTypesTemplate,
  tableServiceTemplate,
  tableTemplate,
} from './templates/table.template.js';

function sharedFiles(names: DomainNames, owned: boolean): GeneratedFile[] {
  const entity = `${SCHEMAS_SRC}/${names.entity.kebab}`;

  return [
    { path: `${entity}.constants.ts`, content: entityConstantsTemplate(names) },
    { path: `${entity}.schema.ts`, content: entitySchemaTemplate(names, owned) },
    { path: `${entity}.schema.spec.ts`, content: entitySchemaSpecTemplate(names) },
    { path: `${entity}.types.ts`, content: entityTypesTemplate(names, owned) },
    {
      path: `${CONTRACTS_SRC}/${names.domain.kebab}.contract.ts`,
      content: owned ? ownedContractTemplate(names) : domainContractTemplate(names),
    },
  ];
}

function serviceFiles(names: DomainNames, { table, owned }: ApiDomainOptions): GeneratedFile[] {
  const domain = `${API_SRC}/api/${names.domain.kebab}/${names.domain.kebab}`;

  if (!table) {
    return [
      { path: `${domain}.service.ts`, content: domainServiceTemplate(names) },
      { path: `${domain}.service.spec.ts`, content: domainServiceSpecTemplate(names) },
    ];
  }

  return [
    {
      path: `${domain}.service.ts`,
      content: owned ? ownedServiceTemplate(names) : tableServiceTemplate(names),
    },
    { path: `${domain}.types.ts`, content: rowTypesTemplate(names) },
    { path: `${domain}.mapper.ts`, content: rowMapperTemplate(names) },
    { path: `${domain}.mapper.spec.ts`, content: rowMapperSpecTemplate(names, owned) },
    {
      path: `${DATABASE_SCHEMA_DIR}/${names.domain.kebab}.ts`,
      content: owned ? ownedTableTemplate(names) : tableTemplate(names),
    },
    ...(owned ? [{ path: `${domain}.e2e.spec.ts`, content: ownedE2eSpecTemplate(names) }] : []),
  ];
}

export function apiDomainFiles(names: DomainNames, options: ApiDomainOptions): GeneratedFile[] {
  const domain = `${API_SRC}/api/${names.domain.kebab}/${names.domain.kebab}`;

  return [
    ...sharedFiles(names, options.owned),
    { path: `${domain}.module.ts`, content: domainModuleTemplate(names) },
    {
      path: `${domain}.controller.ts`,
      content: options.owned ? ownedControllerTemplate(names) : domainControllerTemplate(names),
    },
    ...serviceFiles(names, options),
  ];
}

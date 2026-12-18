import {
  API_SRC,
  CONTRACTS_SRC,
  DATABASE_SCHEMA_DIR,
  SCHEMAS_SRC,
} from './api-domain.constants.js';
import type { ApiDomainNames, GeneratedFile } from './api-domain.types.js';
import { domainContractTemplate } from './templates/contract.template.js';
import {
  domainControllerTemplate,
  domainModuleTemplate,
  domainServiceSpecTemplate,
  domainServiceTemplate,
} from './templates/nest.template.js';
import {
  entityConstantsTemplate,
  entitySchemaSpecTemplate,
  entitySchemaTemplate,
  entityTypesTemplate,
} from './templates/schemas.template.js';
import {
  rowMapperTemplate,
  rowTypesTemplate,
  tableServiceSpecTemplate,
  tableServiceTemplate,
  tableTemplate,
} from './templates/table.template.js';

function sharedFiles(names: ApiDomainNames): GeneratedFile[] {
  const entity = `${SCHEMAS_SRC}/${names.entity.kebab}`;

  return [
    { path: `${entity}.constants.ts`, content: entityConstantsTemplate(names) },
    { path: `${entity}.schema.ts`, content: entitySchemaTemplate(names) },
    { path: `${entity}.schema.spec.ts`, content: entitySchemaSpecTemplate(names) },
    { path: `${entity}.types.ts`, content: entityTypesTemplate(names) },
    {
      path: `${CONTRACTS_SRC}/${names.domain.kebab}.contract.ts`,
      content: domainContractTemplate(names),
    },
  ];
}

function serviceFiles(names: ApiDomainNames, table: boolean): GeneratedFile[] {
  const domain = `${API_SRC}/api/${names.domain.kebab}/${names.domain.kebab}`;

  if (!table) {
    return [
      { path: `${domain}.service.ts`, content: domainServiceTemplate(names) },
      { path: `${domain}.service.spec.ts`, content: domainServiceSpecTemplate(names) },
    ];
  }

  return [
    { path: `${domain}.service.ts`, content: tableServiceTemplate(names) },
    { path: `${domain}.service.spec.ts`, content: tableServiceSpecTemplate(names) },
    { path: `${domain}.types.ts`, content: rowTypesTemplate(names) },
    { path: `${domain}.mapper.ts`, content: rowMapperTemplate(names) },
    { path: `${DATABASE_SCHEMA_DIR}/${names.domain.kebab}.ts`, content: tableTemplate(names) },
  ];
}

export function apiDomainFiles(names: ApiDomainNames, table: boolean): GeneratedFile[] {
  const domain = `${API_SRC}/api/${names.domain.kebab}/${names.domain.kebab}`;

  return [
    ...sharedFiles(names),
    { path: `${domain}.module.ts`, content: domainModuleTemplate(names) },
    { path: `${domain}.controller.ts`, content: domainControllerTemplate(names, table) },
    ...serviceFiles(names, table),
  ];
}

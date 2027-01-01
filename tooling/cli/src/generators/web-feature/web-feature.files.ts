import type { GeneratedFile } from '../../files/file-plan.types.js';
import type { DomainNames } from '../../naming/naming.types.js';
import {
  breadcrumbsTemplate,
  deleteButtonTemplate,
  entityFormTemplate,
  listCardTemplate,
} from './templates/components.template.js';
import { featureCopy } from './templates/copy.template.js';
import {
  apiTemplate,
  constantsTemplate,
  queriesTemplate,
  schemaTemplate,
} from './templates/data.template.js';
import { entityFormSpecTemplate } from './templates/entity-form-spec.template.js';
import { listCardSpecTemplate } from './templates/list-card-spec.template.js';
import { columnsHookTemplate, listHookTemplate } from './templates/list-hooks.template.js';
import {
  detailRouteTemplate,
  listRouteTemplate,
  newRouteTemplate,
} from './templates/routes.template.js';
import { deleteHookTemplate, formHookTemplate } from './templates/write-hooks.template.js';
import { LOCALES_DIR, WEB_SRC } from './web-feature.constants.js';

function routeFiles(names: DomainNames): GeneratedFile[] {
  const routes = `${WEB_SRC}/routes/_app/${names.domain.kebab}`;

  return [
    { path: `${routes}/index.tsx`, content: listRouteTemplate(names) },
    { path: `${routes}/new.tsx`, content: newRouteTemplate(names) },
    { path: `${routes}/$${names.entity.camel}Id.tsx`, content: detailRouteTemplate(names) },
  ];
}

export function webFeatureFiles(names: DomainNames, locales: readonly string[]): GeneratedFile[] {
  const { domain, entity } = names;
  const feature = `${WEB_SRC}/features/${domain.kebab}`;
  const components = `${feature}/components`;
  const hooks = `${feature}/hooks`;

  return [
    { path: `${feature}/api/${domain.kebab}.api.ts`, content: apiTemplate(names) },
    { path: `${feature}/model/${domain.kebab}.constants.ts`, content: constantsTemplate(names) },
    { path: `${feature}/model/${domain.kebab}.schema.ts`, content: schemaTemplate(names) },
    { path: `${feature}/queries/${domain.kebab}.queries.ts`, content: queriesTemplate(names) },
    { path: `${hooks}/use${entity.pascal}List.ts`, content: listHookTemplate(names) },
    { path: `${hooks}/use${entity.pascal}Columns.tsx`, content: columnsHookTemplate(names) },
    { path: `${hooks}/use${entity.pascal}Form.ts`, content: formHookTemplate(names) },
    { path: `${hooks}/useDelete${entity.pascal}.ts`, content: deleteHookTemplate(names) },
    { path: `${components}/${domain.pascal}Breadcrumbs.tsx`, content: breadcrumbsTemplate(names) },
    { path: `${components}/${domain.pascal}Card.tsx`, content: listCardTemplate(names) },
    { path: `${components}/${domain.pascal}Card.spec.tsx`, content: listCardSpecTemplate(names) },
    { path: `${components}/${entity.pascal}Form.tsx`, content: entityFormTemplate(names) },
    { path: `${components}/${entity.pascal}Form.spec.tsx`, content: entityFormSpecTemplate(names) },
    {
      path: `${components}/Delete${entity.pascal}Button.tsx`,
      content: deleteButtonTemplate(names),
    },
    ...routeFiles(names),
    ...locales.map((locale) => ({
      path: `${LOCALES_DIR}/${locale}/${domain.kebab}.json`,
      content: JSON.stringify(featureCopy(names, locale)),
    })),
  ];
}

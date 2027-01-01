import type { DomainNames } from '../../../naming/naming.types.js';

function writeMethods({ domain, entity }: DomainNames): string {
  const contract = `${domain.camel}Contract`;
  const service = `this.${domain.camel}Service`;
  const notFound = `@ApiNotFoundResponse({ description: 'You have no ${entity.words} with this id.' })`;

  return `@Endpoint(${contract}.create, {
    summary: 'Add to your ${domain.words}',
    response: 'The new ${entity.words}.',
  })
  create(
    @Session() session: AuthSession,
    @Body({ schema: ${contract}.create.body }) body: Create${entity.pascal}Input,
  ) {
    return ${service}.create(session.user.id, body);
  }

  @Endpoint(${contract}.update, {
    summary: 'Change one of your ${domain.words}',
    response: 'The changed ${entity.words}.',
  })
  ${notFound}
  update(
    @Session() session: AuthSession,
    @Param({ schema: ${contract}.update.params }) params: ${entity.pascal}Params,
    @Body({ schema: ${contract}.update.body }) body: Update${entity.pascal}Input,
  ) {
    return ${service}.update(session.user.id, params.id, body);
  }

  @Endpoint(${contract}.remove, {
    summary: 'Delete one of your ${domain.words}',
    response: 'The deleted ${entity.words}.',
  })
  ${notFound}
  remove(
    @Session() session: AuthSession,
    @Param({ schema: ${contract}.remove.params }) params: ${entity.pascal}Params,
  ) {
    return ${service}.remove(session.user.id, params.id);
  }`;
}

export function ownedControllerTemplate(names: DomainNames): string {
  const { scope, domain, entity } = names;
  const contract = `${domain.camel}Contract`;
  const service = `this.${domain.camel}Service`;
  const notFound = `@ApiNotFoundResponse({ description: 'You have no ${entity.words} with this id.' })`;

  return `import { Body, Controller, Param, Query } from '@nestjs/common';
import { ApiCookieAuth, ApiNotFoundResponse, ApiUnauthorizedResponse } from '@nestjs/swagger';

import { ${contract} } from '${scope}/contracts';
import type {
  Create${entity.pascal}Input,
  ${entity.pascal}ListQuery,
  ${entity.pascal}Params,
  Update${entity.pascal}Input,
} from '${scope}/schemas';

import { Session } from '../../core/auth/auth.decorators.js';
import type { AuthSession } from '../../core/auth/auth.types.js';
import { Endpoint } from '../../core/http/endpoint.decorators.js';
import { ${domain.pascal}Service } from './${domain.kebab}.service.js';

@Controller()
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'No session cookie, or it has expired.' })
export class ${domain.pascal}Controller {
  constructor(private readonly ${domain.camel}Service: ${domain.pascal}Service) {}

  @Endpoint(${contract}.list, {
    summary: 'List your ${domain.words}',
    response: 'One page of your ${domain.words}.',
  })
  list(
    @Session() session: AuthSession,
    @Query({ schema: ${contract}.list.query }) query: ${entity.pascal}ListQuery,
  ) {
    return ${service}.list(session.user.id, query);
  }

  @Endpoint(${contract}.get, {
    summary: 'Get one of your ${domain.words}',
    response: 'The ${entity.words}.',
  })
  ${notFound}
  get(
    @Session() session: AuthSession,
    @Param({ schema: ${contract}.get.params }) params: ${entity.pascal}Params,
  ) {
    return ${service}.get(session.user.id, params.id);
  }

  ${writeMethods(names)}
}
`;
}

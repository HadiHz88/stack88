import type { ApiDomainNames } from '../api-domain.types.js';

export function domainModuleTemplate({ domain }: ApiDomainNames): string {
  return `import { Module } from '@nestjs/common';

import { ${domain.pascal}Controller } from './${domain.kebab}.controller.js';
import { ${domain.pascal}Service } from './${domain.kebab}.service.js';

@Module({
  controllers: [${domain.pascal}Controller],
  providers: [${domain.pascal}Service],
})
export class ${domain.pascal}Module {}
`;
}

export function domainControllerTemplate({ scope, domain, entity }: ApiDomainNames): string {
  return `import { Controller, Query } from '@nestjs/common';
import { ApiCookieAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';

import { ${domain.camel}Contract } from '${scope}/contracts';
import type { ${entity.pascal}ListQuery } from '${scope}/schemas';

import { Endpoint } from '../../core/http/endpoint.decorators.js';
import { ${domain.pascal}Service } from './${domain.kebab}.service.js';

@Controller()
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'No session cookie, or it has expired.' })
export class ${domain.pascal}Controller {
  constructor(private readonly ${domain.camel}Service: ${domain.pascal}Service) {}

  @Endpoint(${domain.camel}Contract.list, {
    summary: 'List ${domain.words}',
    response: 'One page of ${domain.words}.',
  })
  list(@Query({ schema: ${domain.camel}Contract.list.query }) query: ${entity.pascal}ListQuery) {
    return this.${domain.camel}Service.list(query);
  }
}
`;
}

export function domainServiceTemplate({ scope, domain, entity }: ApiDomainNames): string {
  return `import { Injectable } from '@nestjs/common';

import type { ${entity.pascal}ListQuery, ${entity.pascal}Page } from '${scope}/schemas';

@Injectable()
export class ${domain.pascal}Service {
  list({ page, pageSize }: ${entity.pascal}ListQuery): ${entity.pascal}Page {
    return { items: [], total: 0, page, pageSize };
  }
}
`;
}

export function domainServiceSpecTemplate({ domain }: ApiDomainNames): string {
  return `import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { ${domain.pascal}Service } from './${domain.kebab}.service.js';

describe('${domain.pascal}Service', () => {
  let service: ${domain.pascal}Service;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [${domain.pascal}Service],
    }).compile();

    service = moduleRef.get(${domain.pascal}Service);
  });

  it('starts with an empty page of ${domain.words}', () => {
    expect(service.list({ page: 2, pageSize: 10, sort: '-createdAt' })).toEqual({
      items: [],
      total: 0,
      page: 2,
      pageSize: 10,
    });
  });
});
`;
}

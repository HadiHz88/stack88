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

export function domainControllerTemplate(names: ApiDomainNames, table: boolean): string {
  const { scope, domain, entity } = names;
  const returnType = table ? `Promise<${entity.pascal}[]>` : `${entity.pascal}[]`;

  return `import { Controller, Get } from '@nestjs/common';
import { ApiCookieAuth, ApiOkResponse, ApiOperation, ApiUnauthorizedResponse } from '@nestjs/swagger';

import { ${domain.camel}Contract } from '${scope}/contracts';
import type { ${entity.pascal} } from '${scope}/schemas';

import { ${domain.pascal}Service } from './${domain.kebab}.service.js';

@Controller('${domain.kebab}')
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'No session cookie, or it has expired.' })
export class ${domain.pascal}Controller {
  constructor(private readonly ${domain.camel}Service: ${domain.pascal}Service) {}

  @Get()
  @ApiOperation({ summary: 'List ${domain.words}' })
  @ApiOkResponse({ description: 'Every ${entity.words}.', standardSchema: ${domain.camel}Contract.list.response })
  list(): ${returnType} {
    return this.${domain.camel}Service.list();
  }
}
`;
}

export function domainServiceTemplate({ scope, domain, entity }: ApiDomainNames): string {
  return `import { Injectable } from '@nestjs/common';

import type { ${entity.pascal} } from '${scope}/schemas';

@Injectable()
export class ${domain.pascal}Service {
  list(): ${entity.pascal}[] {
    return [];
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

  it('starts with no ${domain.words}', () => {
    expect(service.list()).toEqual([]);
  });
});
`;
}

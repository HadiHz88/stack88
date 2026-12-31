import {
  applyDecorators,
  HttpCode,
  HttpStatus,
  RequestMapping,
  RequestMethod,
  Version,
} from '@nestjs/common';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';

import type { EndpointContract, EndpointResponse } from '@project-manager/contracts';

import type { EndpointDecorator, EndpointDocs } from './endpoint.types.js';
import { splitVersion } from './endpoint.utils.js';

export function Endpoint<TContract extends EndpointContract>(
  contract: TContract,
  docs: EndpointDocs,
): EndpointDecorator<EndpointResponse<TContract>> {
  const { version, path } = splitVersion(contract.path);
  const status =
    contract.status ?? (contract.method === 'POST' ? HttpStatus.CREATED : HttpStatus.OK);

  return applyDecorators(
    RequestMapping({ method: RequestMethod[contract.method], path }),
    Version(version),
    HttpCode(status),
    ApiOperation({ summary: docs.summary }),
    ApiResponse({ status, description: docs.response, standardSchema: contract.response }),
  );
}

import { Controller, Param, VersioningType } from '@nestjs/common';
import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Test } from '@nestjs/testing';
import { beforeAll, describe, expect, it } from 'vitest';
import { z } from 'zod';

import { defineEndpoint } from '@project-manager/contracts';

import { Endpoint } from './endpoint.decorators.js';

const item = z.object({ id: z.string() });
const docs = { summary: 'An item', response: 'The item.' };

const itemsContract = {
  get: defineEndpoint({
    method: 'GET',
    path: '/v1/items/:id',
    params: item,
    response: item,
  }),
  create: defineEndpoint({ method: 'POST', path: '/v2/items', response: item }),
  search: defineEndpoint({ method: 'POST', path: '/v1/items/search', status: 200, response: item }),
  ping: defineEndpoint({ method: 'GET', path: '/ping', response: item }),
  wrong: defineEndpoint({ method: 'PUT', path: '/v1/items/wrong', response: item }),
  wrongAsync: defineEndpoint({ method: 'PATCH', path: '/v1/items/wrong', response: item }),
};

@Controller()
class ItemsController {
  @Endpoint(itemsContract.get, docs)
  get(@Param({ schema: itemsContract.get.params }) { id }: z.infer<typeof item>) {
    return { id };
  }

  @Endpoint(itemsContract.create, docs)
  create() {
    return Promise.resolve({ id: 'new' });
  }

  @Endpoint(itemsContract.search, docs)
  search() {
    return { id: 'found' };
  }

  @Endpoint(itemsContract.ping, docs)
  ping() {
    return { id: 'pong' };
  }

  // Checked by `tsc`: each `@ts-expect-error` fails the typecheck if its handler compiles.
  // @ts-expect-error the contract answers with a string id
  @Endpoint(itemsContract.wrong, docs)
  wrong() {
    return { id: 1 };
  }

  // @ts-expect-error the contract answers with an id
  @Endpoint(itemsContract.wrongAsync, docs)
  wrongAsync() {
    return Promise.resolve({ name: 'Ada' });
  }
}

describe('@Endpoint()', () => {
  let app: NestNodeApplication;
  const adapter = new NodeAdapter();

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ controllers: [ItemsController] }).compile();
    app = moduleRef.createNestApplication<NestNodeApplication>(adapter, { logger: false });
    // No contract below is on this version, so each route has to take its own from its path.
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '9' });
    await app.init();
    return () => app.close();
  });

  it.each([
    ['GET', '/v1/items/a', 200, { id: 'a' }],
    ['POST', '/v2/items', 201, { id: 'new' }],
    ['POST', '/v1/items/search', 200, { id: 'found' }],
    ['GET', '/ping', 200, { id: 'pong' }],
  ] as const)('serves %s %s, as its contract says', async (method, url, status, body) => {
    const response = await adapter.inject({ method, url });

    expect(response.statusCode).toBe(status);
    expect(response.json()).toEqual(body);
  });

  it('documents the summary and the response the contract declares', () => {
    const document = SwaggerModule.createDocument(app, new DocumentBuilder().build());

    expect(document.paths['/v2/items']?.post).toMatchObject({
      summary: 'An item',
      responses: {
        201: {
          description: 'The item.',
          content: { 'application/json': { schema: { properties: { id: { type: 'string' } } } } },
        },
      },
    });
  });
});

import type { DomainNames } from '../../../naming/naming.types.js';

function e2eSetup({ scope, domain, entity }: DomainNames): string {
  return `import { beforeAll, describe, expect, it } from 'vitest';

import { ${entity.camel}PageSchema, ${entity.camel}Schema } from '${scope}/schemas';

import { createInMemoryTestApp } from '../../test/test-app.factory.js';
import type { TestApp } from '../../test/test-app.types.js';
import { signUp } from '../../test/test-auth.utils.js';
import { WEB_JSON_HEADERS } from '../../test/test.constants.js';

describe('${domain.pascal} (e2e)', () => {
  let api: TestApp;
  let ada: string;
  let grace: string;

  beforeAll(async () => {
    api = await createInMemoryTestApp();
    const password = 'super-secure-password';
    ada = await signUp(api.adapter, { name: 'Ada', email: 'ada@example.com', password });
    grace = await signUp(api.adapter, { name: 'Grace', email: 'grace@example.com', password });
    return api.close;
  });

  function send(
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
    url: string,
    cookie: string,
    body?: object,
  ) {
    return api.adapter.inject({
      method,
      url,
      headers: { ...WEB_JSON_HEADERS, cookie },
      ...(body === undefined ? {} : { payload: JSON.stringify(body) }),
    });
  }

  async function create(cookie: string, name: string) {
    const response = await send('POST', '/v1/${domain.kebab}', cookie, { name });
    expect(response.statusCode).toBe(201);
    return ${entity.camel}Schema.parse(response.json());
  }
`;
}

export function ownedE2eSpecTemplate(names: DomainNames): string {
  const { domain, entity } = names;
  const url = `/v1/${domain.kebab}`;

  return `${e2eSetup(names)}
  it('answers 401 without a session', async () => {
    const response = await api.adapter.inject({ method: 'GET', url: '${url}' });

    expect(response.statusCode).toBe(401);
  });

  it('creates, reads, changes and deletes', async () => {
    const { id } = await create(ada, 'First');
    const url = \`${url}/\${id}\`;

    const changed = await send('PATCH', url, ada, { name: 'Renamed' });
    expect(changed.json()).toMatchObject({ id, name: 'Renamed' });
    expect((await send('GET', url, ada)).json()).toEqual(changed.json());

    expect((await send('DELETE', url, ada)).statusCode).toBe(200);
    expect((await send('GET', url, ada)).statusCode).toBe(404);
  });

  it('rejects a blank name', async () => {
    expect((await send('POST', '${url}', ada, { name: '  ' })).statusCode).toBe(400);
  });

  it('keeps one user out of what belongs to another', async () => {
    const mine = await create(ada, 'Private');
    const url = \`${url}/\${mine.id}\`;

    const list = await send('GET', '${url}', grace);
    expect(${entity.camel}PageSchema.parse(list.json())).toMatchObject({ items: [], total: 0 });

    const attempts = await Promise.all([
      send('GET', url, grace),
      send('PATCH', url, grace, { name: 'Taken' }),
      send('DELETE', url, grace),
    ]);
    expect(attempts.map((response) => response.statusCode)).toEqual([404, 404, 404]);
    expect((await send('GET', url, ada)).json()).toEqual(mine);
  });
});
`;
}

import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { defineEndpoint } from './endpoint.factory.js';
import { resolvePath } from './endpoint.utils.js';

describe('defineEndpoint', () => {
  it('freezes the contract descriptor', () => {
    const endpoint = defineEndpoint({
      method: 'POST',
      path: '/items',
      body: z.object({ name: z.string() }),
      response: z.object({ id: z.string() }),
    });

    expect(Object.isFrozen(endpoint)).toBe(true);
    expect(endpoint.method).toBe('POST');
    expect(endpoint.path).toBe('/items');
  });
});

describe('resolvePath', () => {
  it('interpolates encoded path parameters and appends defined query entries', () => {
    const url = resolvePath(
      '/teams/:teamId/members/:memberId',
      { teamId: 'team/1', memberId: 42 },
      { page: 2, active: true, empty: undefined },
    );

    expect(url).toBe('/teams/team%2F1/members/42?page=2&active=true');
  });

  it('throws when a required path parameter is missing', () => {
    expect(() => resolvePath('/users/:id', {})).toThrow(/Missing path parameter "id"/);
  });
});

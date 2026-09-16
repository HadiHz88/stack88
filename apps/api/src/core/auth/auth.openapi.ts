import type { INestApplication } from '@nestjs/common';
import type { OpenAPIObject } from '@nestjs/swagger';

import { AUTH_BASE_PATH } from '../../lib/better-auth/better-auth.factory.js';
import { BetterAuthService } from '../../lib/better-auth/better-auth.service.js';

export type AuthOpenApiFragment = {
  paths: OpenAPIObject['paths'];
  schemas: Record<string, unknown>;
};

const TAG = 'Auth';

// better-auth names its models `User`, `Session`, `Account` and `Verification`,
// which are the first names this API would pick for its own. Prefixing keeps
// the merge from ever depending on which document was generated first.
const SCHEMA_PREFIX = 'Auth';

const SCHEMA_REF = '#/components/schemas/';

/**
 * The mounted better-auth routes, described for the OpenAPI document. Nest's
 * generator reads controller metadata and these routes have none, so asking
 * better-auth to describe itself is the only way they reach `/docs`.
 */
export async function getAuthOpenApiFragment(app: INestApplication): Promise<AuthOpenApiFragment> {
  const document = await app.get(BetterAuthService).instance.api.generateOpenAPISchema();

  const paths: Record<string, unknown> = {};

  // Paths come back relative to the base path better-auth is mounted on.
  for (const [path, item] of Object.entries(document.paths)) {
    paths[`${AUTH_BASE_PATH}${path}`] = tagOperations(item);
  }

  const schemas: Record<string, unknown> = {};

  for (const [name, schema] of Object.entries(document.components?.schemas ?? {})) {
    schemas[`${SCHEMA_PREFIX}${name}`] = schema;
  }

  const serialized = JSON.stringify({ paths, schemas });

  const fragment: unknown = JSON.parse(
    serialized.replaceAll(SCHEMA_REF, `${SCHEMA_REF}${SCHEMA_PREFIX}`),
  );

  return toOpenApi30(fragment) as AuthOpenApiFragment;
}

/**
 * Rewrites OpenAPI 3.1 nullable unions (`type: ['object', 'null']`) into the 3.0
 * spelling. better-auth generates 3.1 and `@nestjs/swagger` generates 3.0, so
 * without this one document carries both dialects and validates as neither —
 * Swagger UI renders it either way, a client generator does not.
 */
function toOpenApi30(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(toOpenApi30);
  }

  if (typeof value !== 'object' || value === null) {
    return value;
  }

  const result: Record<string, unknown> = {};

  for (const [key, child] of Object.entries(value)) {
    if (key === 'type' && Array.isArray(child) && child.length === 2 && child[1] === 'null') {
      result.type = child[0];
      result.nullable = true;
      continue;
    }

    result[key] = toOpenApi30(child);
  }

  return result;
}

function tagOperations(item: unknown): unknown {
  if (typeof item !== 'object' || item === null) {
    return item;
  }

  const tagged: Record<string, unknown> = {};

  for (const [method, operation] of Object.entries(item)) {
    tagged[method] =
      typeof operation === 'object' && operation !== null
        ? { ...operation, tags: [TAG] }
        : operation;
  }

  return tagged;
}

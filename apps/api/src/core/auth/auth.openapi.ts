import type { INestApplication } from '@nestjs/common';
import type { OpenAPIObject } from '@nestjs/swagger';
import { AuthService } from '@thallesp/nestjs-better-auth';

import { AUTH_BASE_PATH, type Auth } from '../../lib/better-auth/better-auth.factory.js';

export type AuthOpenApiFragment = {
  paths: OpenAPIObject['paths'];
  schemas: Record<string, unknown>;
  sessionCookieName: string;
};

const TAG = 'Auth';

// better-auth names its models `User`, `Session`, `Account` and `Verification`,
// which are the first names this API would pick for its own. Prefixing keeps
// the merge from ever depending on which document was generated first.
const SCHEMA_PREFIX = 'Auth';

const SCHEMA_REF = '#/components/schemas/';

export async function getAuthOpenApiFragment(app: INestApplication): Promise<AuthOpenApiFragment> {
  const auth = app.get<AuthService<Auth>>(AuthService);
  const [document, context] = await Promise.all([
    auth.api.generateOpenAPISchema(),
    auth.instance.$context,
  ]);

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

  return {
    ...(toOpenApi30(fragment) as Pick<AuthOpenApiFragment, 'paths' | 'schemas'>),
    sessionCookieName: context.authCookies.sessionToken.name,
  };
}

function toOpenApi30(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(toOpenApi30);
  }

  if (typeof value !== 'object' || value === null) {
    return value;
  }

  const result: Record<string, unknown> = {};

  for (const [key, child] of Object.entries(value)) {
    if (key === 'type' && Array.isArray(child) && child.length === 2 && child.includes('null')) {
      const nonNullType: unknown = child.find((entry) => entry !== 'null');
      if (typeof nonNullType === 'string') {
        result.type = nonNullType;
        result.nullable = true;
        continue;
      }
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

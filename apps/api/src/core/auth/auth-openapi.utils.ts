import type { INestApplication } from '@nestjs/common';
import { AuthService } from '@thallesp/nestjs-better-auth';

import { AUTH_BASE_PATH } from '../../lib/better-auth/better-auth.constants.js';
import {
  AUTH_OPENAPI_SCHEMA_PREFIX,
  AUTH_OPENAPI_SCHEMA_REF,
  AUTH_OPENAPI_TAG,
} from './auth.constants.js';
import type { Auth, AuthOpenApiFragment } from './auth.types.js';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toOpenApi30(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(toOpenApi30);
  }

  if (!isRecord(value)) {
    return value;
  }

  const result: Record<string, unknown> = {};

  for (const [key, child] of Object.entries(value)) {
    if (key === 'type' && Array.isArray(child) && child.length === 2 && child.includes('null')) {
      const nonNullType: unknown = child.find((entry) => entry !== 'null');
      if (typeof nonNullType === 'string') {
        result['type'] = nonNullType;
        result['nullable'] = true;
        continue;
      }
    }

    result[key] = toOpenApi30(child);
  }

  return result;
}

function tagOperations(item: unknown): unknown {
  if (!isRecord(item)) {
    return item;
  }

  const tagged: Record<string, unknown> = {};

  for (const [method, operation] of Object.entries(item)) {
    tagged[method] = isRecord(operation) ? { ...operation, tags: [AUTH_OPENAPI_TAG] } : operation;
  }

  return tagged;
}

export async function getAuthOpenApiFragment(app: INestApplication): Promise<AuthOpenApiFragment> {
  const auth = app.get<AuthService<Auth>>(AuthService);
  const [document, context] = await Promise.all([
    auth.api.generateOpenAPISchema(),
    auth.instance.$context,
  ]);

  const rawPaths: Record<string, unknown> = {};

  // Paths come back relative to the base path better-auth is mounted on.
  for (const [path, item] of Object.entries(document.paths)) {
    rawPaths[`${AUTH_BASE_PATH}${path}`] = tagOperations(item);
  }

  const rawSchemas: Record<string, unknown> = {};

  for (const [name, schema] of Object.entries(document.components.schemas)) {
    rawSchemas[`${AUTH_OPENAPI_SCHEMA_PREFIX}${name}`] = schema;
  }

  const serialized = JSON.stringify({ paths: rawPaths, schemas: rawSchemas }).replaceAll(
    AUTH_OPENAPI_SCHEMA_REF,
    `${AUTH_OPENAPI_SCHEMA_REF}${AUTH_OPENAPI_SCHEMA_PREFIX}`,
  );
  const normalized = toOpenApi30(JSON.parse(serialized));

  if (!isRecord(normalized) || !isRecord(normalized['paths']) || !isRecord(normalized['schemas'])) {
    throw new Error('Failed to normalize Better Auth OpenAPI fragment.');
  }

  return {
    paths: normalized['paths'],
    schemas: normalized['schemas'],
    sessionCookieName: context.authCookies.sessionToken.name,
  };
}

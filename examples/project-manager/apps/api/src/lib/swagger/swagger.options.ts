import { DocumentBuilder, type OpenAPIObject } from '@nestjs/swagger';
import type { NestJSReferenceConfiguration } from '@scalar/nestjs-api-reference';

import { API_DOCS_TITLE, API_DOCS_VERSION, DOCS_JSON_PATH } from './swagger.constants.js';
import type { SwaggerAuthDocument } from './swagger.types.js';

export function createSwaggerDocumentConfig(
  auth: SwaggerAuthDocument,
): Omit<OpenAPIObject, 'paths'> {
  return new DocumentBuilder()
    .setTitle(API_DOCS_TITLE)
    .setDescription(
      'Every route is private by default: sign in under ' +
        `\`${auth.basePath}\` to get the session cookie. The cookie is httpOnly, so Authorize ` +
        'cannot set it — sign in in this browser and "Try it out" will send it.',
    )
    .setVersion(API_DOCS_VERSION)
    .addCookieAuth(auth.sessionCookieName)
    .build();
}

export function createScalarReferenceOptions(): NestJSReferenceConfiguration {
  return {
    url: `/${DOCS_JSON_PATH}`,
    pageTitle: API_DOCS_TITLE,
    telemetry: false,
    agent: { disabled: true },
    mcp: { disabled: true },
    showDeveloperTools: 'never',
  };
}

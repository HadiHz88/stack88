import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule, type OpenAPIObject } from '@nestjs/swagger';

import { getAuthOpenApiFragment } from '../../core/auth/auth.openapi.js';
import { AUTH_BASE_PATH } from '../better-auth/better-auth.factory.js';

export const DOCS_PATH = 'docs';

const SESSION_COOKIE_NAME = 'better-auth.session_token';

export async function setupSwagger(app: INestApplication): Promise<void> {
  const config = new DocumentBuilder()
    .setTitle('monostack-kit API')
    .setDescription(
      'Every route is private by default: sign in under ' +
        `\`${AUTH_BASE_PATH}\` to get the session cookie. The cookie is httpOnly, so Authorize ` +
        'cannot set it — sign in in this browser and "Try it out" will send it.',
    )
    .setVersion('0.0.0')
    .addCookieAuth(SESSION_COOKIE_NAME)
    .build();

  const auth = await getAuthOpenApiFragment(app);

  const document = (): OpenAPIObject => {
    const generated = SwaggerModule.createDocument(app, config);

    return {
      ...generated,
      paths: { ...generated.paths, ...auth.paths },
      components: {
        ...generated.components,
        schemas: { ...generated.components?.schemas, ...auth.schemas },
      },
    } as OpenAPIObject;
  };

  SwaggerModule.setup(DOCS_PATH, app, document, {
    swaggerOptions: { withCredentials: true },
  });
}

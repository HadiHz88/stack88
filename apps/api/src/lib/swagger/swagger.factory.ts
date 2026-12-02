import type { NestNodeApplication, NodeRequest, NodeResponse } from '@nestjs/platform-node';
import { DocumentBuilder, SwaggerModule, type OpenAPIObject } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';

import { getAuthOpenApiFragment } from '../../core/auth/auth.openapi.js';
import { AUTH_BASE_PATH } from '../better-auth/better-auth.factory.js';

export const DOCS_PATH = 'docs';
const DOCS_JSON_PATH = `${DOCS_PATH}-json`;

const SESSION_COOKIE_NAME = 'better-auth.session_token';

export async function setupSwagger(app: NestNodeApplication): Promise<void> {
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
  const generated = SwaggerModule.createDocument(app, config);

  const document: OpenAPIObject = {
    ...generated,
    paths: { ...generated.paths, ...auth.paths },
    components: {
      ...generated.components,
      schemas: { ...generated.components?.schemas, ...auth.schemas },
    },
  } as OpenAPIObject;

  app.use(`/${DOCS_JSON_PATH}`, (_req: NodeRequest, res: NodeResponse) => {
    res.json(document);
  });

  const reference = apiReference({
    url: `/${DOCS_JSON_PATH}`,
    pageTitle: 'monostack-kit API',
    telemetry: false,
    agent: { disabled: true },
    mcp: { disabled: true },
    showDeveloperTools: 'never',
  });

  // NodeAdapter's send() defaults to text/plain unless the content type is set first.
  app.use(`/${DOCS_PATH}`, (req: NodeRequest, res: NodeResponse) => {
    res.type('html');
    reference(req, res);
  });
}

import type { NestNodeApplication, NodeRequest, NodeResponse } from '@nestjs/platform-node';
import { SwaggerModule, type OpenAPIObject } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';

import { DOCS_JSON_PATH, DOCS_PATH } from './swagger.constants.js';
import { createScalarReferenceOptions, createSwaggerDocumentConfig } from './swagger.options.js';
import type { SwaggerAuthDocument } from './swagger.types.js';

export function setupSwagger(app: NestNodeApplication, auth: SwaggerAuthDocument): void {
  const config = createSwaggerDocumentConfig(auth);
  const generated = SwaggerModule.createDocument(app, config);

  const document: OpenAPIObject = {
    ...generated,
    paths: Object.assign({}, generated.paths, auth.paths),
    components: {
      ...generated.components,
      schemas: Object.assign({}, generated.components?.schemas, auth.schemas),
    },
  };

  const adapter = app.getHttpAdapter();

  adapter.get(`/${DOCS_JSON_PATH}`, (_req: NodeRequest, res: NodeResponse) => {
    res.json(document);
  });

  const reference = apiReference(createScalarReferenceOptions());

  adapter.get(`/${DOCS_PATH}`, (req: NodeRequest, res: NodeResponse) => {
    reference(req, res);
  });
}

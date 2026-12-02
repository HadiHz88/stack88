export type SwaggerAuthDocument = {
  basePath: string;
  paths: Record<string, unknown>;
  schemas: Record<string, unknown>;
  sessionCookieName: string;
};

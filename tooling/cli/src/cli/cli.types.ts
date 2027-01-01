export type GenerateWebFeatureArgs = {
  readonly name: string | undefined;
  readonly entity: string | undefined;
  readonly dryRun: boolean;
  readonly yes: boolean;
};

export type GenerateApiDomainArgs = GenerateWebFeatureArgs & {
  readonly table: boolean | undefined;
  readonly owned: boolean | undefined;
};

export type CliCommand =
  | { readonly kind: 'help' }
  | { readonly kind: 'generate-api-domain'; readonly args: GenerateApiDomainArgs }
  | { readonly kind: 'generate-web-feature'; readonly args: GenerateWebFeatureArgs };

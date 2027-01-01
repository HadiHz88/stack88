export type GenerateApiDomainArgs = {
  readonly name: string | undefined;
  readonly entity: string | undefined;
  readonly table: boolean | undefined;
  readonly owned: boolean | undefined;
  readonly dryRun: boolean;
  readonly yes: boolean;
};

export type CliCommand =
  | { readonly kind: 'help' }
  | { readonly kind: 'generate-api-domain'; readonly args: GenerateApiDomainArgs };

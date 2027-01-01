import type { AppName, Language } from '../project/project.types.js';

export type CreateArgs = {
  readonly directory: string | undefined;
  readonly name: string | undefined;
  readonly title: string | undefined;
  readonly scope: string | undefined;
  readonly small: boolean | undefined;
  readonly apps: readonly AppName[] | undefined;
  readonly languages: readonly Language[] | undefined;
  readonly desktop: boolean | undefined;
  readonly example: boolean | undefined;
  readonly env: boolean | undefined;
  readonly install: boolean | undefined;
  readonly git: boolean | undefined;
  readonly template: string | undefined;
  readonly here: boolean;
  readonly dryRun: boolean;
  readonly yes: boolean;
};

export type CliCommand =
  { readonly kind: 'help' } | { readonly kind: 'create'; readonly args: CreateArgs };

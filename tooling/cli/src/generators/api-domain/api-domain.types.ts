import type { CaseNames } from '../../naming/naming.types.js';

export type ApiDomainInput = {
  readonly name: string;
  readonly entity: string | undefined;
  readonly table: boolean;
};

export type ApiDomainNames = {
  readonly scope: string;
  readonly domain: CaseNames;
  readonly entity: CaseNames;
};

export type GeneratedFile = {
  readonly path: string;
  readonly content: string;
};

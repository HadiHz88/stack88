import type { DomainNames } from '../naming/naming.types.js';

export type ExportEdit = {
  readonly path: string;
  readonly source: string;
  readonly statement: string;
  readonly specifier: string;
};

export type ModuleRegistration = {
  readonly path: string;
  readonly source: string;
  readonly moduleName: string;
  readonly importPath: string;
};

export type NavLinkEdit = {
  readonly path: string;
  readonly source: string;
  readonly names: DomainNames;
};

export type I18nNamespaceEdit = NavLinkEdit & {
  readonly locales: readonly string[];
};

export type Insertion = {
  readonly at: number;
  readonly text: string;
};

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

export type GeneratedFile = {
  readonly path: string;
  readonly content: string;
};

export type FileChange = GeneratedFile & {
  readonly action: 'create' | 'update';
};

export type FilePlan = readonly FileChange[];

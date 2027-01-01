export type FileChange = {
  readonly path: string;
  readonly action: 'create' | 'update';
  readonly content: string;
};

export type FilePlan = readonly FileChange[];

export type GitOutcome = 'committed' | 'initialized' | 'existing-repository';

export type SetupReport = {
  readonly envFiles: readonly string[];
  readonly installed: boolean;
  readonly git: GitOutcome | undefined;
};

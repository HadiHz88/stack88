export type GitOutcome = 'committed' | 'initialized' | 'stale-lockfile' | 'existing-repository';

export type SetupReport = {
  readonly envFiles: readonly string[];
  readonly installed: boolean;
  readonly git: GitOutcome | undefined;
};

export type InstallProgress = {
  readonly expected: number | undefined;
  readonly skipped: number;
  readonly reused: number;
  readonly downloaded: number;
  readonly imported: number;
  readonly error: string | undefined;
};

export type PnpmLogLine = {
  readonly name?: unknown;
  readonly status?: unknown;
  readonly level?: unknown;
  readonly message?: unknown;
};

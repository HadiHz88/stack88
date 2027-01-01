import type { Workspace } from '../workspace/workspace.types.js';

export type CommandContext = {
  readonly workspace: Workspace;
  readonly prompting: boolean;
  readonly dryRun: boolean;
};

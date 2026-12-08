import type { AppName } from '../project/project.types.js';
import { CI_SNIPPETS, CI_WORKFLOW, INFRA_WORKSPACE_LINE } from './apps.constants.js';
import { cut, editText } from './tree.utils.js';

export async function editCiWorkflow(root: string, dropped: readonly AppName[]): Promise<boolean> {
  const snippets = dropped.flatMap((app) =>
    app === 'api' || app === 'web' || app === 'showcase' ? [CI_SNIPPETS[app]] : [],
  );
  if (snippets.length === 0) {
    return false;
  }

  await editText(root, CI_WORKFLOW, (text) =>
    snippets.reduce((current, snippet) => cut(current, snippet, CI_WORKFLOW), text),
  );
  return true;
}

export async function editWorkspaceYaml(
  root: string,
  dropped: readonly AppName[],
): Promise<boolean> {
  if (!dropped.includes('infra')) {
    return false;
  }

  await editText(root, 'pnpm-workspace.yaml', (text) =>
    cut(text, INFRA_WORKSPACE_LINE, 'pnpm-workspace.yaml'),
  );
  return true;
}

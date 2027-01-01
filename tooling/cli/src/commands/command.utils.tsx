import { Text } from 'ink';

import { CliError } from '../cli/cli.error.js';
import type { FilePlan } from '../files/file-plan.types.js';
import { applyPlan } from '../files/file-plan.utils.js';
import { validateKebabName } from '../naming/naming.utils.js';
import { NextSteps } from '../ui/components/NextSteps.js';
import { PlanSummary } from '../ui/components/PlanSummary.js';
import { askConfirm, askText, print, releaseInput, task } from '../ui/terminal.js';
import type { CommandContext } from './command.types.js';

export async function domainName(
  generator: string,
  name: string | undefined,
  prompting: boolean,
): Promise<string> {
  if (name !== undefined) {
    return name;
  }
  if (!prompting) {
    throw new CliError(`Pass a domain name: kit generate ${generator} <name>.`);
  }

  return askText('Domain name, plural and kebab-case (e.g. blog-posts):', validateKebabName);
}

export async function writePlan(
  plan: FilePlan,
  { workspace, prompting, dryRun }: CommandContext,
  nextSteps: readonly string[],
): Promise<void> {
  print(<PlanSummary plan={plan} dryRun={dryRun} />);
  if (dryRun) {
    return;
  }
  if (prompting && !(await askConfirm('Write these files?', true).finally(releaseInput))) {
    print(<Text dimColor>Nothing written.</Text>);
    return;
  }

  await task(`Writing ${String(plan.length)} files`, () => applyPlan(workspace.root, plan));
  print(<NextSteps steps={nextSteps} />);
}

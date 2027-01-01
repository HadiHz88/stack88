import { Text } from 'ink';

import { CliError } from '../cli/cli.error.js';
import type { GenerateApiDomainArgs } from '../cli/cli.types.js';
import { applyPlan } from '../files/file-plan.utils.js';
import { planApiDomain } from '../generators/api-domain/api-domain.generator.js';
import type { ApiDomainInput } from '../generators/api-domain/api-domain.types.js';
import { apiDomainNextSteps } from '../generators/api-domain/api-domain.utils.js';
import { validateKebabName } from '../naming/naming.utils.js';
import { Header } from '../ui/components/Header.js';
import { NextSteps } from '../ui/components/NextSteps.js';
import { PlanSummary } from '../ui/components/PlanSummary.js';
import { askConfirm, askText, print, releaseInput, task } from '../ui/terminal.js';
import { resolveWorkspace } from '../workspace/workspace.utils.js';

async function domainName(args: GenerateApiDomainArgs, prompting: boolean): Promise<string> {
  if (args.name !== undefined) {
    return args.name;
  }
  if (!prompting) {
    throw new CliError('Pass a domain name: kit generate api-domain <name>.');
  }

  return askText('Domain name, plural and kebab-case (e.g. blog-posts):', validateKebabName);
}

async function collectInput(
  args: GenerateApiDomainArgs,
  prompting: boolean,
): Promise<ApiDomainInput> {
  const name = await domainName(args, prompting);
  const table = args.table ?? (prompting && (await askConfirm('Add a database table?', false)));
  const owned =
    args.owned ??
    (table && prompting && (await askConfirm('Does each record belong to a user?', false)));

  return { name, entity: args.entity, table, owned };
}

export async function generateApiDomain(
  args: GenerateApiDomainArgs,
  interactive: boolean,
): Promise<void> {
  const prompting = interactive && !args.yes;
  print(<Header title="kit" detail="generate api-domain" />);
  const workspace = await resolveWorkspace(process.cwd());
  const input = await collectInput(args, prompting).finally(releaseInput);
  const plan = await task(`Planning ${input.name}`, () => planApiDomain(workspace, input));

  print(<PlanSummary plan={plan} dryRun={args.dryRun} />);
  if (args.dryRun) {
    return;
  }
  if (prompting && !(await askConfirm('Write these files?', true).finally(releaseInput))) {
    print(<Text dimColor>Nothing written.</Text>);
    return;
  }

  await task(`Writing ${String(plan.length)} files`, () => applyPlan(workspace.root, plan));
  print(<NextSteps steps={apiDomainNextSteps(workspace.scope, input.table)} />);
}

import { join } from 'node:path';

import { API_DOMAIN_GENERATOR } from '../cli/cli.constants.js';
import type { GenerateApiDomainArgs } from '../cli/cli.types.js';
import { pathExists } from '../files/file-plan.utils.js';
import { planApiDomain } from '../generators/api-domain/api-domain.generator.js';
import type { ApiDomainInput } from '../generators/api-domain/api-domain.types.js';
import { apiDomainNextSteps } from '../generators/api-domain/api-domain.utils.js';
import { WEB_SRC } from '../generators/web-feature/web-feature.constants.js';
import { Header } from '../ui/components/Header.js';
import { askConfirm, print, releaseInput, task } from '../ui/terminal.js';
import { resolveWorkspace } from '../workspace/workspace.utils.js';
import { domainName, writePlan } from './command.utils.js';

async function collectInput(
  args: GenerateApiDomainArgs,
  prompting: boolean,
): Promise<ApiDomainInput> {
  const name = await domainName(API_DOMAIN_GENERATOR, args.name, prompting);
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
  print(<Header title="kit" detail={`generate ${API_DOMAIN_GENERATOR}`} />);
  const workspace = await resolveWorkspace(process.cwd());
  const input = await collectInput(args, prompting).finally(releaseInput);
  const plan = await task(`Planning ${input.name}`, () => planApiDomain(workspace, input));
  const hasWeb = await pathExists(join(workspace.root, WEB_SRC));

  await writePlan(
    plan,
    { workspace, prompting, dryRun: args.dryRun },
    apiDomainNextSteps(workspace.scope, input, hasWeb),
  );
}

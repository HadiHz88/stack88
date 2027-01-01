import { WEB_FEATURE_GENERATOR } from '../cli/cli.constants.js';
import type { GenerateWebFeatureArgs } from '../cli/cli.types.js';
import { planWebFeature, readLocales } from '../generators/web-feature/web-feature.generator.js';
import { webFeatureNextSteps } from '../generators/web-feature/web-feature.utils.js';
import { Header } from '../ui/components/Header.js';
import { print, releaseInput, task } from '../ui/terminal.js';
import { resolveWorkspace } from '../workspace/workspace.utils.js';
import { domainName, writePlan } from './command.utils.js';

export async function generateWebFeature(
  args: GenerateWebFeatureArgs,
  interactive: boolean,
): Promise<void> {
  const prompting = interactive && !args.yes;
  print(<Header title="kit" detail={`generate ${WEB_FEATURE_GENERATOR}`} />);
  const workspace = await resolveWorkspace(process.cwd());
  const name = await domainName(WEB_FEATURE_GENERATOR, args.name, prompting).finally(releaseInput);
  const input = { name, entity: args.entity };
  const plan = await task(`Planning ${name}`, () => planWebFeature(workspace, input));

  await writePlan(
    plan,
    { workspace, prompting, dryRun: args.dryRun },
    webFeatureNextSteps(workspace.scope, input, await readLocales(workspace.root)),
  );
}

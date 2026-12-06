import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { Text } from 'ink';

import { CliError } from '../cli/cli.error.js';
import type { CreateArgs } from '../cli/cli.types.js';
import { nextSteps } from '../project/next-steps.utils.js';
import type { ProjectOptions } from '../project/project.types.js';
import { setUp } from '../setup/setup.utils.js';
import {
  assertEmptyDirectory,
  defaultTemplate,
  fetchTemplate,
  ownVersion,
  templateLabel,
} from '../template/template.utils.js';
import { scaffold } from '../transforms/scaffold.transform.js';
import { exists } from '../transforms/tree.utils.js';
import { NextSteps } from '../ui/components/NextSteps.js';
import { ProjectSummary } from '../ui/components/ProjectSummary.js';
import { ScaffoldReport } from '../ui/components/ScaffoldReport.js';
import { askConfirm, askText, print, releaseInput } from '../ui/terminal.js';
import { collectProject, collectSetup } from './answers.utils.js';

async function resolveTarget(args: CreateArgs, prompting: boolean, cwd: string): Promise<string> {
  if (args.here) {
    return cwd;
  }
  if (args.directory !== undefined) {
    return resolve(cwd, args.directory);
  }
  if (!prompting) {
    throw new CliError('Pass a directory, or --here to use the current one.');
  }

  const directory = await askText(
    'Where should the project go?',
    (value) => (value.trim() ? undefined : 'Enter a directory.'),
    'my-app',
  );
  return resolve(cwd, directory);
}

async function assertUntouchedTemplate(root: string): Promise<void> {
  const manifest = await readFile(join(root, 'package.json'), 'utf8').catch(() => '');
  if (!manifest.includes('"name": "stack88"')) {
    throw new CliError(`${root} is not an unrenamed copy of the stack88 template.`);
  }
}

async function dryRun(source: string, cwd: string, project: ProjectOptions): Promise<void> {
  const scratch = await mkdtemp(join(tmpdir(), 'create-stack88-'));
  try {
    await fetchTemplate(source, scratch, cwd);
    print(<ScaffoldReport report={await scaffold(scratch, project)} setup={undefined} />);
    print(<Text dimColor>Dry run: nothing was written.</Text>);
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
}

async function materialize(args: CreateArgs, target: string, source: string, cwd: string) {
  if (args.here) {
    await assertUntouchedTemplate(target);
    return;
  }

  await assertEmptyDirectory(target);
  await mkdir(target, { recursive: true });
  await fetchTemplate(source, target, cwd);
}

async function confirmed(prompting: boolean): Promise<void> {
  if (prompting && !(await askConfirm('Create it?', true))) {
    throw new CliError('Cancelled.');
  }
}

async function decide(args: CreateArgs, prompting: boolean, cwd: string) {
  const target = await resolveTarget(args, prompting, cwd);
  const project = await collectProject(args, prompting, target);
  const setup = await collectSetup(args, prompting, args.here && (await exists(target, '.git')));
  const version = await ownVersion();
  const source = args.template ?? defaultTemplate(version);

  print(<ProjectSummary target={target} project={project} setup={setup} template={source} />);
  if (!args.dryRun) {
    await confirmed(prompting);
  }
  return { target, project, setup, version, source };
}

export async function createProject(args: CreateArgs, interactive: boolean): Promise<void> {
  const prompting = interactive && !args.yes;
  const cwd = process.cwd();
  const decision = await decide(args, prompting, cwd).finally(releaseInput);
  const { target, project, setup, version, source } = decision;

  if (args.dryRun) {
    await dryRun(args.here ? cwd : source, cwd, project);
    return;
  }

  await materialize(args, target, source, cwd);
  const report = await scaffold(target, project);
  const setupReport = await setUp(target, project, setup, templateLabel(args.template, version));

  print(<ScaffoldReport report={report} setup={setupReport} />);
  const directory = args.here ? undefined : relative(cwd, target) || '.';
  print(<NextSteps steps={nextSteps(directory, project, setupReport)} />);
}

import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { Text } from 'ink';

import { CliError } from '../cli/cli.error.js';
import type { CreateArgs } from '../cli/cli.types.js';
import { nextSteps } from '../project/next-steps.utils.js';
import type { ProjectOptions, SetupOptions } from '../project/project.types.js';
import { writeEnvFiles } from '../setup/env.utils.js';
import { initRepository } from '../setup/git.utils.js';
import { installDependencies } from '../setup/install.utils.js';
import type { SetupReport } from '../setup/setup.types.js';
import {
  assertEmptyDirectory,
  defaultTemplate,
  fetchTemplate,
  ownVersion,
  templateLabel,
} from '../template/template.utils.js';
import { scaffold } from '../transforms/scaffold.transform.js';
import { exists } from '../transforms/tree.utils.js';
import { Header } from '../ui/components/Header.js';
import { NextSteps } from '../ui/components/NextSteps.js';
import { ProjectSummary } from '../ui/components/ProjectSummary.js';
import { ScaffoldReport } from '../ui/components/ScaffoldReport.js';
import { askConfirm, askText, print, releaseInput, task, trackInstall } from '../ui/terminal.js';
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
    await task('Downloading the template', () => fetchTemplate(source, scratch, cwd));
    const report = await task('Shaping the project', () => scaffold(scratch, project));
    print(<ScaffoldReport report={report} setup={undefined} />);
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
  await task('Downloading the template', () => fetchTemplate(source, target, cwd));
}

async function setUp(
  root: string,
  project: ProjectOptions,
  setup: SetupOptions,
  templateRef: string,
): Promise<SetupReport> {
  const envFiles = setup.env ? await writeEnvFiles(root, project.apps) : [];
  if (setup.install) {
    await trackInstall((onProgress) => installDependencies(root, onProgress));
  }
  const git = setup.git
    ? await task('Initializing git', () => initRepository(root, templateRef))
    : undefined;

  return { envFiles, installed: setup.install, git };
}

async function confirmed(prompting: boolean): Promise<void> {
  if (prompting && !(await askConfirm('Create it?', true))) {
    throw new CliError('Cancelled.');
  }
}

async function decide(args: CreateArgs, prompting: boolean, cwd: string, version: string) {
  const target = await resolveTarget(args, prompting, cwd);
  const project = await collectProject(args, prompting, target);
  const setup = await collectSetup(args, prompting, args.here && (await exists(target, '.git')));
  const source = args.template ?? defaultTemplate(version);

  print(<ProjectSummary target={target} project={project} setup={setup} template={source} />);
  if (!args.dryRun) {
    await confirmed(prompting);
  }
  return { target, project, setup, source };
}

export async function createProject(args: CreateArgs, interactive: boolean): Promise<void> {
  const prompting = interactive && !args.yes;
  const cwd = process.cwd();
  const version = await ownVersion();
  print(<Header title="create-stack88" detail={`v${version}`} />);
  const decision = await decide(args, prompting, cwd, version).finally(releaseInput);
  const { target, project, setup, source } = decision;

  if (args.dryRun) {
    await dryRun(args.here ? cwd : source, cwd, project);
    return;
  }

  await materialize(args, target, source, cwd);
  const report = await task('Shaping the project', () => scaffold(target, project));
  const setupReport = await setUp(target, project, setup, templateLabel(args.template, version));

  print(<ScaffoldReport report={report} setup={setupReport} />);
  const directory = args.here ? undefined : relative(cwd, target) || '.';
  print(<NextSteps steps={nextSteps(directory, project, setupReport)} />);
}

import { APP_DIRECTORIES } from '../project/project.constants.js';
import type { AppName } from '../project/project.types.js';
import {
  API_ROOT_SCRIPTS,
  API_TURBO_TASK,
  DEPCRUISE_ALIASES,
  DEPCRUISE_SCRIPT_INFRA,
  LAUNCH_CONFIGURATIONS,
  LAUNCH_FILE,
  PRETTIER_OVERRIDES,
  TAILWIND_APPS,
  TAILWIND_CONFIG_FONTS,
  TAILWIND_CONFIG_WORKSPACE,
  TURBO_BUILD_ENV,
} from './apps.constants.js';
import { asObject, editJson, pruneList, withoutEntries } from './tree.utils.js';

function keepOnly(
  dropped: readonly AppName[],
  table: Partial<Record<AppName, string | readonly string[]>>,
): string[] {
  return dropped.flatMap((app) => table[app] ?? []);
}

export async function editKnip(root: string, dropped: readonly AppName[]): Promise<void> {
  await editJson(root, 'knip.json', (knip) => {
    const workspaces = asObject(knip['workspaces'], 'knip.json workspaces');
    for (const app of dropped) {
      delete workspaces[APP_DIRECTORIES[app]];
    }
    // knip follows CSS imports only while some workspace depends on tailwindcss. With one, it checks
    // the fonts itself and rejects this ignore as unneeded, so the template cannot carry it.
    if (TAILWIND_APPS.every((app) => dropped.includes(app))) {
      const config = asObject(workspaces[TAILWIND_CONFIG_WORKSPACE], 'knip.json tailwind-config');
      config['ignoreDependencies'] = [TAILWIND_CONFIG_FONTS];
    }
  });
}

export async function editDepcruiseTsconfig(
  root: string,
  dropped: readonly AppName[],
): Promise<void> {
  const aliases = DEPCRUISE_ALIASES.filter((entry) => dropped.includes(entry.app));

  await editJson(root, 'tsconfig.depcruise.json', (tsconfig) => {
    const options = asObject(
      tsconfig['compilerOptions'],
      'tsconfig.depcruise.json compilerOptions',
    );
    const paths = asObject(options['paths'], 'tsconfig.depcruise.json paths');
    for (const { alias, target } of aliases) {
      pruneList(paths, alias, [target]);
    }
    if (dropped.includes('infra')) {
      pruneList(tsconfig, 'include', ['infra']);
    }
  });
}

export async function editPrettierrc(root: string, dropped: readonly AppName[]): Promise<void> {
  const files = keepOnly(dropped, PRETTIER_OVERRIDES);
  await editJson(root, '.prettierrc.json', (config) => {
    config['overrides'] = withoutEntries(config['overrides'], 'files', files, 'prettier overrides');
  });
}

export async function editTurbo(root: string, dropped: readonly AppName[]): Promise<void> {
  const variables = keepOnly(dropped, TURBO_BUILD_ENV);
  await editJson(root, 'turbo.json', (turbo) => {
    const tasks = asObject(turbo['tasks'], 'turbo.json tasks');
    pruneList(asObject(tasks['build'], 'turbo build'), 'env', variables);
    if (dropped.includes('api')) {
      delete tasks[API_TURBO_TASK];
    }
  });
}

export async function editLaunch(root: string, dropped: readonly AppName[]): Promise<boolean> {
  const names = keepOnly(dropped, LAUNCH_CONFIGURATIONS);
  const result = { empty: false };
  await editJson(root, LAUNCH_FILE, (launch) => {
    const kept = withoutEntries(launch['configurations'], 'name', names, LAUNCH_FILE);
    launch['configurations'] = kept;
    result.empty = kept.length === 0;
  });

  return result.empty;
}

export async function editRootPackage(root: string, dropped: readonly AppName[]): Promise<void> {
  await editJson(root, 'package.json', (manifest) => {
    const scripts = asObject(manifest['scripts'], 'package.json scripts');
    if (dropped.includes('api')) {
      for (const script of API_ROOT_SCRIPTS) {
        delete scripts[script];
      }
    }
    if (dropped.includes('infra') && typeof scripts['depcruise'] === 'string') {
      scripts['depcruise'] = scripts['depcruise'].replace(DEPCRUISE_SCRIPT_INFRA, ' ');
    }
  });
}

import type { AppName } from '../project/project.types.js';
import { DROPPED_GUIDE_EDITS } from './dropped-guide.constants.js';
import { DROPPED_README_EDITS } from './dropped-readme.constants.js';
import {
  DOMAIN_SKILL,
  DOMAIN_SKILL_EDITS,
  FEATURE_SKILL,
  FEATURE_SKILL_EDITS,
  I18N_SKILL,
  I18N_SKILL_EDITS,
  SKILL_APPS,
  SKILLS_LOCK,
} from './dropped-skills.constants.js';
import { AGENTS_GUIDE, ROOT_README } from './template-only.constants.js';
import type { DroppedEdits, DroppedGroup } from './transforms.types.js';
import { asObject, editJson, editSnippets, exists, removeIfPresent } from './tree.utils.js';

function droppedGroups(dropped: readonly AppName[]): DroppedGroup[] {
  const has = (app: AppName) => dropped.includes(app);

  return [
    ...(has('api') || has('web') ? (['browser'] as const) : []),
    ...(has('web') && has('mobile') ? (['clients'] as const) : []),
    ...dropped,
  ];
}

async function dropSkills(root: string, dropped: readonly AppName[]): Promise<string[]> {
  const unused = Object.entries(SKILL_APPS)
    .filter(([, apps]) => apps.every((app) => dropped.includes(app)))
    .map(([skill]) => skill);
  const paths = unused.map((skill) => `.agents/skills/${skill}`);
  await Promise.all(paths.map((path) => removeIfPresent(root, path)));
  await editJson(root, SKILLS_LOCK, (lock) => {
    const skills = asObject(lock['skills'], `${SKILLS_LOCK} skills`);
    for (const skill of unused) {
      delete skills[skill];
    }
  });

  return paths;
}

export async function dropFromDocs(
  root: string,
  dropped: readonly AppName[],
): Promise<{ removed: string[] }> {
  if (dropped.length === 0) {
    return { removed: [] };
  }

  const removed = await dropSkills(root, dropped);
  const groups = droppedGroups(dropped);
  const editFor = async (path: string, edits: DroppedEdits) => {
    await editSnippets(
      root,
      path,
      groups.flatMap((group) => edits[group] ?? []),
    );
  };
  await editFor(ROOT_README, DROPPED_README_EDITS);
  await editFor(AGENTS_GUIDE, DROPPED_GUIDE_EDITS);
  await editFor(I18N_SKILL, I18N_SKILL_EDITS);
  if (await exists(root, FEATURE_SKILL)) {
    await editFor(FEATURE_SKILL, FEATURE_SKILL_EDITS);
  }
  if (await exists(root, DOMAIN_SKILL)) {
    await editFor(DOMAIN_SKILL, DOMAIN_SKILL_EDITS);
  }

  return { removed };
}

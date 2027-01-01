import type { ProjectOptions } from '../project/project.types.js';
import { droppedApps, droppedLanguages } from '../project/project.utils.js';
import { dropApps } from './apps.transform.js';
import { dropDesktop } from './desktop.transform.js';
import { dropFromDocs } from './docs.transform.js';
import { docsMentioning } from './docs.utils.js';
import { dropExample } from './example.transform.js';
import { dropLanguages } from './languages.transform.js';
import { renameProject } from './rename.transform.js';
import { keepSmall } from './small.transform.js';
import { removeTemplateOnly } from './template-only.transform.js';
import { setTitle } from './title.transform.js';
import type { TransformReport } from './transforms.types.js';

export async function scaffold(root: string, project: ProjectOptions): Promise<TransformReport> {
  const dropped = droppedApps(project.apps);
  const templateOnly = await removeTemplateOnly(root);
  const example = project.example ? { removed: [] } : await dropExample(root);
  const languages = await dropLanguages(root, droppedLanguages(project.languages));
  const apps = await dropApps(root, dropped);
  const desktop = project.desktop ? { removed: [] } : await dropDesktop(root, project.apps);
  const small =
    project.small && project.apps.includes('web') ? await keepSmall(root) : { removed: [] };
  const docs = await dropFromDocs(root, dropped);
  const mentions = await docsMentioning(root, dropped);
  await setTitle(root, project.title);
  const renamed = await renameProject(root, project);

  return {
    removed: [
      ...templateOnly.removed,
      ...example.removed,
      ...languages.removed,
      ...apps.removed,
      ...desktop.removed,
      ...small.removed,
      ...docs.removed,
    ],
    edited: apps.edited,
    renamed,
    docsMentioningDropped: mentions,
  };
}

import { UI_EXAMPLES } from './ui-examples.constants';
import type { UiComponent, UiExampleId } from './ui-examples.types';
import { extractType, listComponentFiles, pageExampleIds } from './ui-examples.utils';

// The code shown is the file that runs, so the two cannot drift apart.
const sources = import.meta.glob<string>('./components/*Example.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
});

// The package's source rather than its build, which has no comments, file names or styles to show.
const packageSources = import.meta.glob<string>(
  [
    '../../../../../packages/ui/src/components/*/*.{ts,tsx}',
    '!../../../../../packages/ui/src/components/*/*.spec.*',
  ],
  { query: '?raw', import: 'default', eager: true },
);

export function getUiExampleSource(id: UiExampleId): string {
  const { file } = UI_EXAMPLES[id];
  const source = sources[`./components/${file}`];
  if (source === undefined) {
    throw new Error(`No example file named ${file}.`);
  }
  return source.trimEnd();
}

export function getComponentFiles(component: UiComponent) {
  const files = listComponentFiles(Object.keys(packageSources), component.folder);
  if (files.length === 0) {
    throw new Error(`No component folder named ${component.folder} in packages/ui.`);
  }
  return files;
}

export function getComponentTypes(component: UiComponent): string {
  const typeFiles = Object.entries(packageSources).filter(([path]) => path.endsWith('.types.ts'));
  return component.types
    .map((name) => {
      const declaration = typeFiles
        .map(([, source]) => extractType(source, name))
        .find((found) => found !== undefined);
      if (declaration === undefined) {
        throw new Error(`packages/ui exports no type named ${name}.`);
      }
      return declaration;
    })
    .join('\n\n');
}

export function getUiExamplesText(pageId: string): string | undefined {
  const ids = pageExampleIds(pageId);
  if (ids.length === 0) {
    return undefined;
  }
  const examples = ids.map((id) => {
    const { title, description, file } = UI_EXAMPLES[id];
    const code = `\`\`\`tsx title="${file}"\n${getUiExampleSource(id)}\n\`\`\``;
    return `## ${title}\n\n${description}\n\n${code}`;
  });
  return ['The page runs each example below. This is their code.', ...examples].join('\n\n');
}

export function getComponentText(component: UiComponent): string {
  const files = getComponentFiles(component).map(
    ({ name, role, url }) => `- [${name}](${url}): ${role}`,
  );
  return [
    `## Props\n\n\`\`\`ts\n${getComponentTypes(component)}\n\`\`\``,
    `## Change it\n\n${files.join('\n')}`,
  ].join('\n\n');
}

import { UI_EXAMPLES } from './ui-examples.constants';
import type { UiExampleId } from './ui-examples.types';

const UI_EXAMPLE_IDS = Object.keys(UI_EXAMPLES) as UiExampleId[];

// The code shown is the file that runs, so the two cannot drift apart.
const sources = import.meta.glob<string>('./components/*Example.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export function getUiExampleSource(id: UiExampleId): string {
  const { file } = UI_EXAMPLES[id];
  const source = sources[`./components/${file}`];
  if (source === undefined) {
    throw new Error(`No example file named ${file}.`);
  }
  return source.trimEnd();
}

export function getUiExamplesText(): string {
  const examples = UI_EXAMPLE_IDS.map((id) => {
    const { title, description, file } = UI_EXAMPLES[id];
    const code = `\`\`\`tsx title="${file}"\n${getUiExampleSource(id)}\n\`\`\``;
    return `## ${title}\n\n${description}\n\n${code}`;
  });
  return ['The page runs each example below. This is their code.', ...examples].join('\n\n');
}

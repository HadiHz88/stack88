import { CliError } from '../cli/cli.error.js';

// TanStack Router writes this file on every dev and build run, but lint and the typecheck read it
// before either, so the routes go from it by hand. `name` is their shared identifier prefix
// (`AppPosts`), `segment` their shared path (`/posts`).
export function dropRoutes(tree: string, name: string, segment: string): string {
  const edited = tree
    .replaceAll(new RegExp(String.raw`const ${name}\w*Route = [\s\S]*?\} as any\);\n`, 'g'), '')
    .replaceAll(new RegExp(String.raw` {4}'/\w+${segment}/[^']*': \{[\s\S]*?\n {4}\};\n`, 'g'), '')
    .replaceAll(new RegExp(String.raw`\n +\| '(?:/_\w+)?${segment}(?:/[^']*)?'`, 'g'), '')
    .replaceAll(new RegExp(String.raw`^.*\b${name}\w*Route.*\n`, 'gm'), '');

  if (edited === tree || edited.includes(`${segment}/`) || edited.includes(name)) {
    throw new CliError(`The template changed: the ${segment} routes could not be removed.`);
  }

  return edited;
}

import { CliError } from '../cli/cli.error.js';

const ROUTE_ENTRY =
  /^ {4}'[^']*': \{\n {6}id: '([^']*)';\n.*\n {6}fullPath: '([^']*)';\n {6}preLoaderRoute: typeof (\w+)RouteImport;\n.*\n {4}\};\n/gm;

// TanStack Router writes this file on every dev and build run, but lint and the typecheck read it
// before either, so the routes go from it by hand. `name` is the identifier prefix they share
// (`AppPosts`).
export function dropRoutes(tree: string, name: string): string {
  const entries = [...tree.matchAll(ROUTE_ENTRY)].filter(([, , , route]) =>
    route?.startsWith(name),
  );
  if (entries.length === 0) {
    throw new CliError(`The template changed: the ${name} routes could not be removed.`);
  }

  const paths = new Set(
    entries
      .flatMap(([, id = '', fullPath = '']) => [id, fullPath, fullPath.replace(/\/$/, '')])
      // A layout without a path of its own answers `/`, which is the home page's.
      .filter((path) => path !== '' && path !== '/'),
  );

  return entries
    .reduce((text, [entry]) => text.replace(entry, ''), tree)
    .replaceAll(/\n +\| '([^']*)'/g, (member, path: string) => (paths.has(path) ? '' : member))
    .replaceAll(new RegExp(String.raw`const ${name}\w*Route = [\s\S]*?\} as any\);\n`, 'g'), '')
    .replaceAll(
      new RegExp(String.raw`(?:interface|const) ${name}\w*RouteChildren\b[^{]*\{[^}]*\};?\n`, 'g'),
      '',
    )
    .replaceAll(new RegExp(String.raw`^.*\b${name}\w*Route.*\n`, 'gm'), '')
    .replaceAll(/\n{3,}/g, '\n\n');
}

import {
  NPM_NOTICE_PATTERN,
  START_ROUTE_PATTERN,
  START_ROUTES,
  START_ROUTES_PATTERN,
} from './start-routes.constants';
import { startRouteOrder } from './start-routes.utils';

function startRoutesText(directives: string, npmAvailable: boolean): string {
  const bodies = new Map(
    [...directives.matchAll(START_ROUTE_PATTERN)].map(([, route, body = '']) => [route, body]),
  );
  return startRouteOrder(npmAvailable)
    .filter((route) => bodies.has(route))
    .map((route) => {
      const { title, pick } = START_ROUTES[route];
      return `**${title}.** ${pick}\n\n${bodies.get(route)?.trim()}`;
    })
    .join('\n\n');
}

// The plain-text counterpart of the markdown plugin: same notice, same order, no picker.
export function resolveStartRoutes(markdown: string, npmAvailable: boolean): string {
  const text = markdown
    .replaceAll(START_ROUTES_PATTERN, (_, directives: string) =>
      startRoutesText(directives, npmAvailable),
    )
    .replaceAll(NPM_NOTICE_PATTERN, (_, notice: string) => (npmAvailable ? '' : notice.trim()));

  const unknown = /^:{3,}.*$/m.exec(text);
  if (unknown) {
    throw new Error(`Unknown markdown directive "${unknown[0]}".`);
  }
  return text;
}

import { START_ROUTES, START_ROUTES_LEGEND } from './start-routes.constants';
import type { StartRoute } from './start-routes.types';

export function isStartRoute(name: string | null | undefined): name is StartRoute {
  return typeof name === 'string' && Object.hasOwn(START_ROUTES, name);
}

export function startRouteOrder(npmAvailable: boolean): readonly StartRoute[] {
  return npmAvailable ? ['npm', 'template'] : ['template', 'npm'];
}

function renderOption(route: StartRoute, checked: boolean): string {
  const { title, pick } = START_ROUTES[route];
  const input = `<input type="radio" name="start-route" value="${route}"${checked ? ' checked' : ''}>`;
  return `<label class="start-routes-option">${input}<span class="start-routes-title">${title}</span><span class="start-routes-pick">${pick}</span></label>`;
}

export function renderStartRoutePicker(npmAvailable: boolean): string {
  const options = startRouteOrder(npmAvailable).map((route, index) =>
    renderOption(route, index === 0),
  );
  return `<fieldset class="start-routes-picker"><legend>${START_ROUTES_LEGEND}</legend>${options.join('')}</fieldset>`;
}

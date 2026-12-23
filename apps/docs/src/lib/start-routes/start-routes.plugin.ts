import {
  NPM_NOTICE_DIRECTIVE,
  START_ROUTE_DIRECTIVE,
  START_ROUTES_DIRECTIVE,
} from './start-routes.constants';
import type { DirectiveContext, DirectiveNode } from './start-routes.types';
import { isStartRoute, renderStartRoutePicker } from './start-routes.utils';

export function createStartRoutesPlugin(npmAvailable: boolean) {
  return {
    name: 'start-routes',
    // Astro keeps rendered markdown between builds until its config changes, and compares only
    // plain values: without this one, flipping the variable would serve the previous pages.
    npmAvailable,
    containerDirective(node: DirectiveNode, context: DirectiveContext): void {
      if (node.name === NPM_NOTICE_DIRECTIVE) {
        if (npmAvailable) {
          context.removeNode(node);
        } else {
          context.setField(node, 'data', {
            hName: 'aside',
            hProperties: { className: ['npm-notice'] },
          });
        }
        return;
      }

      if (node.name === START_ROUTES_DIRECTIVE) {
        context.setField(node, 'data', {
          hName: 'div',
          hProperties: { className: ['start-routes'] },
        });
        context.prependChild(node, { type: 'html', value: renderStartRoutePicker(npmAvailable) });
        return;
      }

      const route = node.attributes?.['id'];
      if (node.name !== START_ROUTE_DIRECTIVE || !isStartRoute(route)) {
        throw new Error(`Unknown markdown directive ":::${node.name}{#${route ?? ''}}".`);
      }
      context.setField(node, 'data', {
        hName: 'div',
        hProperties: { className: ['start-route'], dataRoute: route },
      });
    },
  };
}

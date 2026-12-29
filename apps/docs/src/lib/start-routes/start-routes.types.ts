import type { satteriCollectImagesPlugin } from '@astrojs/markdown-satteri';

import type { START_ROUTES } from './start-routes.constants';

// Astro's package does not export Sätteri's plugin types, only functions that return them.
type MdastPlugin = ReturnType<typeof satteriCollectImagesPlugin>;

type DirectiveVisitor = Extract<MdastPlugin, { containerDirective: unknown }>['containerDirective'];

export type StartRoute = keyof typeof START_ROUTES;

export type DirectiveNode = Parameters<DirectiveVisitor>[0];

export type DirectiveContext = Parameters<DirectiveVisitor>[1];

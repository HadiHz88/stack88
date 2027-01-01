import type { APP_NAMES } from './project.constants.js';

export type AppName = (typeof APP_NAMES)[number];

export type ProjectOptions = {
  readonly name: string;
  readonly title: string;
  readonly scope: string;
  readonly apps: readonly AppName[];
  readonly desktop: boolean;
  readonly example: boolean;
};

export type SetupOptions = {
  readonly env: boolean;
  readonly install: boolean;
  readonly git: boolean;
};

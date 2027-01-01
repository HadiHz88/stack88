import type { APP_NAMES, LANGUAGES } from './project.constants.js';

export type AppName = (typeof APP_NAMES)[number];

export type Language = (typeof LANGUAGES)[number];

export type ProjectOptions = {
  readonly name: string;
  readonly title: string;
  readonly scope: string;
  readonly small: boolean;
  readonly apps: readonly AppName[];
  readonly languages: readonly Language[];
  readonly desktop: boolean;
  readonly example: boolean;
};

export type SetupOptions = {
  readonly env: boolean;
  readonly install: boolean;
  readonly git: boolean;
};

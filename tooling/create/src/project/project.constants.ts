export const APP_NAMES = ['api', 'web', 'mobile', 'showcase', 'infra'] as const;

export const SMALL_APPS = ['api', 'web'] as const;

export const APP_DIRECTORIES = {
  api: 'apps/api',
  web: 'apps/web',
  mobile: 'apps/mobile',
  showcase: 'apps/showcase',
  infra: 'infra',
} as const;

export const APP_DESCRIPTIONS = {
  api: 'NestJS API with Postgres, Redis and better-auth',
  web: 'React + Vite SPA (optional Tauri desktop shell)',
  mobile: 'Expo + React Native app (experimental)',
  showcase: 'Astro static site',
  infra: 'Pulumi program',
} as const;

export const LANGUAGES = ['en', 'fr', 'ar'] as const;

export const BASE_LANGUAGE = 'en' as const;

export const LANGUAGE_NAMES = {
  en: 'English',
  fr: 'French',
  ar: 'Arabic, right to left',
} as const;

export const PROJECT_NODE_MAJOR = 26;

export const NAME_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

export const TITLE_PATTERN = /^[^\s"\\<>{}][^"\\<>{}\n]{0,49}$/;

export const SCOPE_PATTERN = /^@[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

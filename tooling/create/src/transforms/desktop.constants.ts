export const DESKTOP_SHELL = 'apps/web/src-tauri';

export const WEB_MANIFEST = 'apps/web/package.json';

export const WEB_README = 'apps/web/README.md';

export const DESKTOP_SCRIPTS = ['desktop:dev', 'desktop:build'] as const;

export const DESKTOP_DEV_DEPENDENCY = '@tauri-apps/cli';

export const DESKTOP_README_HEADING = '## Desktop app (Tauri)';

export const DESKTOP_README_LINES = /^(?:\| `desktop:[a-z]+`|src-tauri\/ ).*\n/gm;

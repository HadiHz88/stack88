import type { SnippetEdits } from './transforms.types.js';

export const DESKTOP_SHELL = 'apps/web/src-tauri';

export const DESKTOP_REPORT_LINE = 'the code only the desktop app needs';

export const DESKTOP_ROOT_EDITS: SnippetEdits = {
  'README.md': [
    [/ +Tauri 2 desktop shell in src-tauri\/\n/, ''],
    [', the Tauri desktop app, and Docker', ', and Docker'],
    [/- \*\*Rust \(`rustup`\)\*\* only .*\n/, ''],
  ],
  'AGENTS.md': [[/;\n +Tauri 2 desktop shell in src-tauri\/ .*\n/, '\n']],
  '.dependency-cruiser.js': [['|src-tauri/target', '']],
  '.gitignore': [[/# Cargo output and schemas .*\ntarget\/\napps\/web\/src-tauri\/gen\/\n\n/, '']],
  'packages/schemas/src/auth-config.constants.ts': [
    [
      /\/\/ How a pending two-step challenge reaches [\s\S]*?\n\/\/ `\?error=` on/,
      '// The `?error=` on',
    ],
    [/ {2}RESPONSE_HEADER: .*\n {2}REQUEST_HEADER: .*\n/, ''],
  ],
};

export const WEB_MANIFEST = 'apps/web/package.json';

export const DESKTOP_SCRIPTS = ['desktop:dev', 'desktop:build'] as const;

export const DESKTOP_DEV_DEPENDENCY = '@tauri-apps/cli';

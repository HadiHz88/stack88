import type { SnippetEdits } from './transforms.types.js';

export const DESKTOP_API_EDITS: SnippetEdits = {
  'apps/api/.env.example': [
    [
      "# send credentialed requests and writes. `tauri://localhost` (macOS, Linux) and\n# `http://tauri.localhost` (Windows) are the desktop app's webview origins.\n",
      '# send credentialed requests and writes.\n',
    ],
    [',tauri://localhost,http://tauri.localhost', ''],
  ],
  'docker/storage-cors.json': [[', "tauri://localhost", "http://tauri.localhost"', '']],
  'apps/api/Dockerfile.dockerignore': [['**/src-tauri/target\n', '']],
  'apps/api/README.md': [
    ['comma-separated web and desktop origins', 'comma-separated web origins'],
    [
      "entries that have a host —\n  `http(s)://` sites and the desktop app's `tauri://localhost` — with credentials;",
      'entries that have a host,\n  such as `https://app.example.com`, with credentials;',
    ],
    [
      /enables email\/password, the `admin\(\)` plugin \(which refuses banned users\), and `bearer\(\)` for the\n[\s\S]*?`Authorization: Bearer`\), and\n/,
      'enables email/password and the `admin()` plugin (which refuses banned users), and\n',
    ],
    [/ {4}A pending challenge is a cookie, and also a [\s\S]*?\n {4}app sends back as .*\n/, ''],
  ],
  'apps/api/vitest.config.ts': [[',tauri://localhost', '']],
  'apps/api/src/test/test.constants.ts': [[/export const DESKTOP_ORIGIN .*\n/, '']],
  'apps/api/src/core/auth/auth.e2e.spec.ts': [
    [' TWO_FACTOR_CHALLENGE,', ''],
    [' DESKTOP_ORIGIN,\n', ''],
    [/ {2}it\('authenticates the desktop app [\s\S]*?\n {2}\}\);\n\n/, ''],
    [/\n {4}it\('lets the desktop app finish without cookies'[\s\S]*?\n {4}\}\);\n/, ''],
  ],
  'apps/api/src/lib/better-auth/better-auth.options.ts': [
    [' bearer,', ''],
    [/ *\/\/ The desktop webview cannot keep .*\n *bearer\(\),\n/, ''],
  ],
  'apps/api/src/lib/better-auth/better-auth.constants.ts': [
    [
      /\/\/ better-auth's own name for the cookie .*\nexport const AUTH_TWO_FACTOR_COOKIE_NAME .*\n\n/,
      '',
    ],
    [/export const AUTH_TWO_FACTOR_PATH_PREFIX .*\n/, ''],
  ],
  'apps/api/src/lib/better-auth/better-auth-two-factor.options.ts': [
    [/import \{ parseSetCookieHeader, .*\n/, ''],
    ["import { TWO_FACTOR_CHALLENGE } from '@stack88/schemas';\n\n", ''],
    ['  AUTH_TWO_FACTOR_COOKIE_NAME,\n  AUTH_TWO_FACTOR_PATH_PREFIX,\n', ''],
    [/\/\/ The desktop webview drops the challenge cookie [\s\S]*?(?=const CHALLENGED_PATHS)/, ''],
    [/ {4}before: \[[\s\S]*?\n {4}\],\n/, ''],
    [/ *\{ matcher: \(\) => true, handler: exposeChallenge \},\n/, ''],
  ],
};

import { DESKTOP_SHELL } from './desktop.constants.js';
import type { SnippetEdits } from './transforms.types.js';

export const DESKTOP_WEB_PATHS = [
  DESKTOP_SHELL,
  'apps/web/src/lib/desktop-auth.constants.ts',
  'apps/web/src/lib/desktop-auth.utils.spec.ts',
  'apps/web/src/lib/desktop-auth.utils.ts',
  'apps/web/src/lib/desktop.setup.ts',
  'apps/web/src/lib/desktop.utils.ts',
  'apps/web/src/lib/web-url.utils.spec.ts',
  'apps/web/src/lib/web-url.utils.ts',
] as const;

const WEB_PAGE_URL_EDITS = [
  ["import { env } from '$/lib/env';\nimport { webPageUrl } from '$/lib/web-url.utils';\n", ''],
  [
    'webPageUrl(RESET_PASSWORD_PATH, env.VITE_WEB_URL, window.location.origin)',
    'new URL(RESET_PASSWORD_PATH, window.location.origin).href',
  ],
] as const;

const IS_DESKTOP_IMPORT = "import { isDesktop } from '$/lib/desktop.utils';\n";

const CLEAR_TOKEN_EDITS = [
  ["import { clearDesktopAuthToken } from '$/lib/desktop-auth.utils';\n", ''],
  [/ *clearDesktopAuthToken\(\);\n/, ''],
] as const;

const WINDOW_HEADER_EDITS = [
  [/ mac-window:pl-\d+/, ''],
  [/ *data-tauri-drag-region="deep"\n/, ''],
] as const;

export const DESKTOP_WEB_EDITS: SnippetEdits = {
  'turbo.json': [[/,\s*"VITE_WEB_URL",\s*"TAURI_ENV_PLATFORM"/, '']],
  'apps/web/.env.example': [[/\n# Origin of the web app\. Only a desktop build [\s\S]*$/, '']],
  'apps/web/Dockerfile.dockerignore': [['**/src-tauri/target/\n', '']],
  'apps/web/README.md': [
    [/\| `desktop:dev` .*\n\| `desktop:build` .*\n/, ''],
    [/\| `VITE_WEB_URL` .*\n/, ''],
    [
      /`VITE_STORAGE_URL`, and a desktop build [\s\S]*?`TRUSTED_ORIGINS`\. The config/,
      '`VITE_STORAGE_URL`. The config',
    ],
    [/src-tauri\/ .*\n/, ''],
    [/ Magic links are hidden in the desktop app,[\s\S]*?hidden there as well\./, ''],
    [/ Passkeys are hidden in the desktop app [\s\S]*?origin\./, ''],
    [
      /Two exceptions are\ndeliberate: the macOS title-bar room [\s\S]*?every language, and Latin-only/,
      'One exception is\ndeliberate: Latin-only',
    ],
    [/## Desktop app \(Tauri\)\n[\s\S]*?\n(?=## )/, ''],
  ],
  'apps/web/vite.config.ts': [
    [', VITE_WEB_URL, TAURI_ENV_PLATFORM }', ' }'],
    ["['VITE_', 'TAURI_ENV_']", "'VITE_'"],
    [/ *\/\/ A desktop build runs on [\s\S]*?\n {6}\}\n/, ''],
    [/ {2}server: \{\n *\/\/ Cargo writes [\s\S]*?\n {2}\},\n/, ''],
  ],
  'apps/web/src/main.tsx': [["import '$/lib/desktop.setup';\n", '']],
  'apps/web/src/styles/global.css': [[/\n\/\* The macOS desktop window [\s\S]*$/, '']],
  'apps/web/src/lib/env.ts': [[/ {2}VITE_WEB_URL: z\n[\s\S]*?undefined\)\),\n/, '']],
  'apps/web/src/lib/api-client.ts': [
    ["import { desktopAuthHeaders } from '$/lib/desktop-auth.utils';\n", ''],
    [/ *\/\/ Browsers send the API's .*\n/, ''],
    [/ *getHeaders: desktopAuthHeaders,\n/, ''],
  ],
  'apps/web/src/features/auth/api/auth-client.ts': [
    [/import \{[^}]*\} from '\$\/lib\/desktop-auth\.utils';\n/, ''],
    [/ *auth: \{ type: 'Bearer', .*\n/, ''],
    [/ *setDesktopTwoFactorHeader\(.*\n/, ''],
    [/ *onSuccess\(context\) \{\n.*\n *\},\n/, ''],
  ],
  'apps/web/src/features/auth/components/AuthShell.tsx': WINDOW_HEADER_EDITS,
  'apps/web/src/shared/components/layout/DevHeader.tsx': WINDOW_HEADER_EDITS,
  'apps/web/src/shared/components/layout/Header.tsx': WINDOW_HEADER_EDITS,
  'apps/web/src/features/auth/components/TwoFactorChallengeForm.tsx': [
    ['{vm.canTrustDevice ? (\n', ''],
    [/\n *\) : null\}(?=\n\n *\{vm\.errorMessage)/, ''],
  ],
  'apps/web/src/features/auth/hooks/useAuthMethods.ts': [
    [IS_DESKTOP_IMPORT, ''],
    ['(data, isDesktop())', '(data)'],
  ],
  'apps/web/src/features/auth/hooks/useForgotPassword.ts': WEB_PAGE_URL_EDITS,
  'apps/web/src/features/auth/hooks/useSetPassword.ts': WEB_PAGE_URL_EDITS,
  'apps/web/src/features/auth/hooks/useSignOut.ts': CLEAR_TOKEN_EDITS,
  'apps/web/src/features/auth/hooks/useTwoFactorChallenge.ts': [
    [IS_DESKTOP_IMPORT, ''],
    [/ *\/\/ Trust is kept in a cookie, .*\n *canTrustDevice: .*\n/, ''],
  ],
  'apps/web/src/features/auth/utils/auth-config.utils.ts': [
    [/,\n *desktop: boolean,\n\)/, ')'],
    [/ *\/\/ A magic link opens the system browser, .*\n/, ''],
    [" && !(desktop && method === 'magic-link')", ''],
    [', desktop: boolean', ''],
    ['(config, method, desktop)', '(config, method)'],
    [/ *\/\/ Google refuses to open [\s\S]*?desktop \? \[\] : /, '    socialProviders: '],
  ],
  'apps/web/src/features/auth/utils/auth-config.utils.spec.ts': [
    [/\n {2}it\('drops magic links in the desktop app[\s\S]*?\n {2}\}\);\n/, ''],
    [/\n {2}it\('drops Google and GitHub in the desktop app[\s\S]*?\n {2}\}\);\n/, ''],
    [/\),\s*false,?\s*\)/g, '))'],
  ],
  'apps/web/src/features/auth/utils/auth-route.utils.ts': [
    [IS_DESKTOP_IMPORT, ''],
    ['method, isDesktop())', 'method)'],
  ],
  'apps/web/src/features/auth/utils/auth-route.utils.spec.ts': [
    [/\n {2}it\('keeps magic links out of the desktop app[\s\S]*?\n {2}\}\);\n/, ''],
    [/afterEach\(\(\) => \{\n.*\n\}\);\n\n/, ''],
    ['{ afterEach, describe, expect, it, vi }', '{ describe, expect, it }'],
  ],
  'apps/web/src/features/auth/utils/passkey.utils.ts': [
    [IS_DESKTOP_IMPORT, ''],
    [/\/\/ The desktop webview serves .*\n/, ''],
    ['!isDesktop() && ', ''],
  ],
  'apps/web/src/features/users/hooks/useDeleteAccount.ts': CLEAR_TOKEN_EDITS,
};

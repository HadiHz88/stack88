import { fileURLToPath } from 'node:url';
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { z } from 'zod';

const sourceDirectory = fileURLToPath(new URL('./src', import.meta.url));

function requireUrl(name: string, value: string | undefined, purpose: string): void {
  if (!z.url().safeParse(value).success) {
    throw new Error(
      `${name} must be a URL ${purpose}, got ${JSON.stringify(value)}. ` +
        'Copy apps/web/.env.example to apps/web/.env, or set it in the build environment.',
    );
  }
}

function validateWebEnv(mode: string, command: 'build' | 'serve'): Plugin {
  return {
    name: 'project-manager-validate-web-env',
    buildStart() {
      const { VITE_API_URL, VITE_STORAGE_URL, VITE_WEB_URL, TAURI_ENV_PLATFORM } = loadEnv(
        mode,
        process.cwd(),
        ['VITE_', 'TAURI_ENV_'],
      );

      requireUrl('VITE_API_URL', VITE_API_URL, 'to reach the API');
      if (command !== 'build') {
        return;
      }
      // Without it the Content-Security-Policy leaves the bucket out and every upload is blocked.
      requireUrl('VITE_STORAGE_URL', VITE_STORAGE_URL, 'for uploads in a build');
      // A desktop build runs on tauri://localhost, which no browser can open from an email.
      if (TAURI_ENV_PLATFORM !== undefined) {
        requireUrl('VITE_WEB_URL', VITE_WEB_URL, 'for links a desktop build emails');
      }
    },
  };
}

// ` <origin>` for a CSP source list, or nothing when the value is not a URL.
function originOf(value: string | undefined): string {
  const parsed = z.url().safeParse(value);
  return parsed.success ? ` ${new URL(parsed.data).origin}` : '';
}

function contentSecurityPolicy(mode: string): Plugin {
  return {
    name: 'project-manager-content-security-policy',
    apply: 'build',
    transformIndexHtml() {
      const { VITE_API_URL, VITE_STORAGE_URL } = loadEnv(mode, process.cwd(), 'VITE_');
      const apiOrigin = originOf(VITE_API_URL);
      // Uploads go from the browser straight to the bucket, not through the API.
      const storageOrigin = originOf(VITE_STORAGE_URL);

      const policy = [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self'",
        "style-src-elem 'self' 'unsafe-inline'",
        "font-src 'self'",
        `img-src 'self' data:${apiOrigin}`,
        `connect-src 'self'${apiOrigin}${storageOrigin}`,
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ].join('; ');

      return [
        {
          tag: 'meta',
          attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
          injectTo: 'head-prepend',
        },
      ];
    },
  };
}

export default defineConfig(({ mode, command }) => ({
  // tanstackRouter must run before react(): it rewrites the files react() then compiles.
  plugins: [
    validateWebEnv(mode, command),
    tanstackRouter({
      target: 'react',
      // @tanstack/router-plugin interpolates the file path into single quotes unescaped.
      autoCodeSplitting: !process.cwd().includes("'"),
      // Keeps the generated tree byte-identical to Prettier's output.
      semicolons: true,
    }),
    react(),
    babel({
      presets: [
        // Workspace packages resolve outside node_modules, so the compiler would otherwise
        // memoize their dist too; TanStack Table rows keep one identity while their state changes.
        reactCompilerPreset({ sources: (filename) => filename.startsWith(`${sourceDirectory}/`) }),
      ],
    }),
    tailwindcss(),
    contentSecurityPolicy(mode),
  ],
  resolve: {
    // Keep in sync with tsconfig.json and vitest.config.ts.
    alias: { $: sourceDirectory },
  },
  server: {
    // Cargo writes thousands of files under src-tauri/target during `tauri dev`.
    watch: { ignored: ['**/src-tauri/**'] },
  },
  build: {
    assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined),
  },
}));

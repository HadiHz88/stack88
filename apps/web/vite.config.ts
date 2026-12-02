import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { z } from 'zod';

function validateWebEnv(mode: string): Plugin {
  return {
    name: 'monostack-validate-web-env',
    buildStart() {
      const { VITE_API_URL } = loadEnv(mode, process.cwd(), 'VITE_');

      if (!z.url().safeParse(VITE_API_URL).success) {
        throw new Error(
          `VITE_API_URL must be a URL, got ${JSON.stringify(VITE_API_URL)}. ` +
            'Copy apps/web/.env.example to apps/web/.env, or set it in the build environment.',
        );
      }
    },
  };
}

export default defineConfig(({ mode }) => ({
  // tanstackRouter must run before react(): it rewrites the files react() then compiles.
  plugins: [
    validateWebEnv(mode),
    tanstackRouter({
      target: 'react',
      // @tanstack/router-plugin interpolates the file path into single quotes unescaped.
      autoCodeSplitting: !process.cwd().includes("'"),
      // Keeps the generated tree byte-identical to Prettier's output.
      semicolons: true,
    }),
    react(),
    tailwindcss(),
  ],
  resolve: {
    // Keep in sync with tsconfig.json and vitest.config.ts.
    alias: { $: fileURLToPath(new URL('./src', import.meta.url)) },
  },
}));

import { fileURLToPath } from 'node:url';
import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const sourceDirectory = fileURLToPath(new URL('./src', import.meta.url));

export default defineConfig({
  // Tests compile like the app, with the same `sources` as vite.config.ts: the React Compiler
  // changes when hooks re-read state, and must leave workspace packages' dist alone.
  plugins: [
    react(),
    babel({
      presets: [
        reactCompilerPreset({ sources: (filename) => filename.startsWith(`${sourceDirectory}/`) }),
      ],
    }),
  ],
  resolve: {
    alias: { $: sourceDirectory },
  },
  test: {
    environment: 'happy-dom',
    setupFiles: ['./src/test/vitest.setup.ts'],
    include: ['src/**/*.spec.{ts,tsx}'],
    exclude: ['src/**/*.browser.spec.ts'],
    passWithNoTests: true,
    env: { VITE_API_URL: 'http://localhost:3000' },
  },
});

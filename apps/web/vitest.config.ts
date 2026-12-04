import { fileURLToPath } from 'node:url';
import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Tests compile like the app: the React Compiler changes when hooks re-read state.
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  resolve: {
    alias: { $: fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'happy-dom',
    setupFiles: ['./src/test/vitest.setup.ts'],
    include: ['src/**/*.spec.{ts,tsx}'],
    passWithNoTests: true,
    env: { VITE_API_URL: 'http://localhost:3000' },
  },
});

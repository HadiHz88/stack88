import { defineConfig } from '@playwright/test';

// The addresses of a local setup, answered by the containers of compose.browser.yaml: the bundle,
// the cookies and the bucket's CORS rules see the usual origins while `pnpm dev` keeps the ports.
const HOST_RULES = [
  'MAP localhost:5174 127.0.0.1:15174',
  'MAP localhost:3000 127.0.0.1:13000',
  'MAP rustfs:9000 127.0.0.1:19000',
];

export default defineConfig({
  testDir: './src',
  testMatch: '**/*.browser.spec.ts',
  outputDir: './test-results',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL: 'http://localhost:5174',
    browserName: 'chromium',
    locale: 'en-US',
    trace: 'retain-on-failure',
    launchOptions: { args: [`--host-resolver-rules=${HOST_RULES.join(',')}`] },
  },
});

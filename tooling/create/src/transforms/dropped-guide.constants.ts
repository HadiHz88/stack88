import type { DroppedEdits } from './transforms.types.js';

export const DROPPED_GUIDE_EDITS: DroppedEdits = {
  api: [
    ['`add-api-domain`, ', ''],
    [' and `db-migration` are', ' are'],
    [', a Nest pattern this repo replaced', ''],
    [/apps\/api +NestJS .*\n/, ''],
    [/\*\*`apps\/api\/src`\*\*[\s\S]*?\n\n/, ''],
    [/- \*\*`\*\.config\.ts`\*\*[\s\S]*?\n(?=- )/, ''],
    [" and the API's `database/schema/index.ts`", ''],
    [/- In `apps\/api`:\n(?: {2}.*\n)+/, ''],
    ['- In every app except `apps/api`:', '- In every app:'],
    [/Start a new API domain with[\s\S]*?\n\n/, ''],
    [/Postgres, Redis and RustFS \(S3-compatible storage\) come[\s\S]*?\n\n/, ''],
    [/`apps\/api` splits its tests[\s\S]*?cannot check\.\n\n/, ''],
    [/The test environment lives in `apps\/api[\s\S]*?\n\n/, ''],
    [/- \*\*A route's Zod schema goes on[\s\S]*?\n(?=- \*\*Zod 4 only)/, ''],
    [/- \*\*Use official NestJS modules[\s\S]*?\n(?=- \*\*Environment access)/, ''],
    ['`src/config/env.ts` in the API,\n  `src/lib/env.ts` in the client apps', '`src/lib/env.ts`'],
    [' — a test in `apps/api` fails when the two drift', ''],
    [/- \*\*In `apps\/api`, a service reads[\s\S]*?\n(?=- )/, ''],
    [/ {2}`apps\/api\/drizzle\/`, .*\n/, ''],
    [/ {2}The Nest CLI .*\n/, ''],
  ],
  web: [
    [/apps\/web +React 19[\s\S]*?\n(?=[a-z])/, ''],
    [/\*\*`apps\/web\/src`\*\*[\s\S]*?\n\n/, ''],
    [/ {2}`apps\/web\/src\/routeTree\.gen\.ts` .*\n/, ''],
    [/- \*\*React Compiler & MVVM in `apps\/web`\*\*[\s\S]*?\n(?=- \*\*Two TypeScript)/, ''],
  ],
  mobile: [
    [/apps\/mobile +Expo .*\n/, ''],
    [/\*\*`apps\/mobile\/src`\*\*[\s\S]*?\n\n/, ''],
  ],
  showcase: [
    [/apps\/showcase +Astro .*\n/, ''],
    [/\*\*`apps\/showcase\/src`\*\*[\s\S]*?\n\n/, ''],
    [/ {2}`@astrojs\/check` caps .*\n/, ''],
  ],
  infra: [
    [/infra +Pulumi program.*\n/, ''],
    ['never import apps or `infra`.', 'never import apps.'],
    ['never import each other or `infra`.', 'never import each other.'],
    ['never imports apps, packages, or `infra`,', 'never imports apps or packages,'],
    [/ {2}Pulumi caps .*\n/, ''],
  ],
  clients: [['`add-feature`, ', '']],
  browser: [
    [/Its pages in `apps\/web` start[\s\S]*?\n\n/, ''],
    [
      ', apart from the integration and browser tiers below',
      ', apart from the integration tier below',
    ],
    [/`apps\/web` has one more tier[\s\S]*?\n\n/, ''],
  ],
};

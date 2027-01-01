import type { DroppedEdits } from './transforms.types.js';

export const DROPPED_README_EDITS: DroppedEdits = {
  api: [
    [/ {2}api\/ +NestJS .*\n/, ''],
    [/- \*\*Docker\*\*, for the backing[\s\S]*?\n(?=\n|- )/, ''],
    [/- \*\*PostgreSQL 16\+[\s\S]*?\n(?=\n|- )/, ''],
    [", setting\n`BETTER_AUTH_SECRET` in the API's (skip", ' (skip'],
    ['Then start the services,\nmigrate, and boot:', 'Then boot:'],
    [/pnpm services:up +# .*\npnpm --filter @stack88\/api db:migrate\n/, ''],
    [/`pnpm services:down` stops them[\s\S]*?\n\n/, ''],
    [/- the API on `http.*\n/, ''],
    [/(?:\| `pnpm services:.*\n)+/, ''],
    [/\| `pnpm test:integration` .*\n/, ''],
    [/- \[`apps\/api\/README\.md`\][\s\S]*?\n(?=- )/, ''],
    [/- `test:integration` runs[\s\S]*?\n(?=\n|- `test:browser`)/, ''],
    [/- \*\*No external database required[\s\S]*?\n(?=- )/, ''],
    [/- \*\*Nest Observe reports[\s\S]*?\n(?=\n|- |$)/, ''],
  ],
  web: [
    [/ {2}web\/ +React 19 .*\n(?: {10,}.*\n)*/, ''],
    [/- the web app on `http.*\n/, ''],
    [/`pnpm build` — and therefore[\s\S]*?\n\n/, ''],
    [/- \[`apps\/web\/README\.md`\][\s\S]*?\n(?=- )/, ''],
  ],
  mobile: [
    [/ {2}mobile\/ +experimental: .*\n/, ''],
    [/- the mobile app's Expo server .*\n/, ''],
    [/- \[`apps\/mobile\/README\.md`\][\s\S]*?\n(?=- )/, ''],
    [/ React, React DOM and React Native are\nleft out: [\s\S]*?`apps\/mobile`\)\./, ''],
    [/- \*\*No native mobile builds\.\*\*.*\n/, ''],
  ],
  showcase: [
    [/ {2}showcase\/ +Astro .*\n/, ''],
    [/- the showcase on `http.*\n/, ''],
    ['; `astro check` in `apps/showcase`', ''],
    [/- \[`apps\/showcase\/README\.md`\][\s\S]*?\n(?=- )/, ''],
  ],
  infra: [
    [/infra\/ +Pulumi program.*\n/, ''],
    [/- \*\*`infra\/` declares no resources .*\n/, ''],
  ],
  browser: [
    [/\| `pnpm browser:up` .*\n\| `pnpm test:browser` .*\n\| `pnpm browser:down` .*\n/, ''],
    [/- `test:browser` builds[\s\S]*?\n(?=\n)/, ''],
  ],
};

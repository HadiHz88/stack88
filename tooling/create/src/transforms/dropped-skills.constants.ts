import type { AppName } from '../project/project.types.js';
import type { DroppedEdits } from './transforms.types.js';

export const SKILLS_LOCK = 'skills-lock.json';

// A skill goes once none of the apps it serves is kept.
export const SKILL_APPS: Readonly<Record<string, readonly AppName[]>> = {
  'add-api-domain': ['api'],
  'db-migration': ['api'],
  drizzle: ['api'],
  'nestjs-best-practices': ['api'],
  'react-router': ['web'],
  'router-plugin': ['web'],
  'expo-dev-client': ['mobile'],
  'expo-native-ui': ['mobile'],
  astro: ['showcase'],
  'add-feature': ['web', 'mobile'],
  'tanstack-query': ['web', 'mobile'],
  'better-auth-best-practices': ['api', 'web', 'mobile'],
  'better-auth-security-best-practices': ['api', 'web', 'mobile'],
};

export const FEATURE_SKILL = '.agents/skills/add-feature/SKILL.md';

export const FEATURE_SKILL_EDITS: DroppedEdits = {
  browser: [[/If the pages list, create and edit[\s\S]*?\n(?=## 2)/, '']],
  api: [
    [' (see the `add-api-domain` skill)', ''],
    [/, with `@Roles\(\[ADMIN_ROLE\]\)`.*/, '.'],
  ],
  mobile: [
    ['a client app (apps/web or apps/mobile)', 'apps/web'],
    [/### `apps\/mobile\/src\/features[\s\S]*?\n(?=## )/, ''],
    [", except Expo's `App.tsx`", ''],
    [/pnpm --filter @stack88\/mobile typecheck .*\n/, ''],
  ],
};

export const DOMAIN_SKILL = '.agents/skills/add-api-domain/SKILL.md';

export const DOMAIN_SKILL_EDITS: DroppedEdits = {
  web: [[/If the domain is `--owned` and needs pages[\s\S]*?\n\n/, '']],
};

export const I18N_SKILL = '.agents/skills/add-i18n-keys/SKILL.md';

export const I18N_SKILL_EDITS: DroppedEdits = {
  api: [[/ {3}- \*\*`apps\/api`\*\*: .*\n/, '']],
  web: [[/ {3}- \*\*`apps\/web`\*\*: .*\n/, '']],
  mobile: [[/ {3}- \*\*`apps\/mobile`\*\*: .*\n/, '']],
  showcase: [
    [' or Paraglide JS (for apps/showcase)', ''],
    [/The product apps and the Astro site have [^.]*\. /, ''],
    [/## B\. Astro site[\s\S]*?\n(?=## )/, ''],
    [/pnpm --filter @stack88\/showcase test.*\n/, ''],
  ],
};

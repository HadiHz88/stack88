import { describe, it } from 'node:test';
import { RuleTester } from 'oxlint/plugins-dev';

import plugin from './architecture.plugin.mjs';

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester();

tester.run('no-wildcard-reexport', plugin.rules['no-wildcard-reexport'], {
  valid: [
    {
      code: "export { userSchema, type User } from './user.schema.js';",
      filename: 'index.ts',
    },
    { code: 'export const value = 1;', filename: 'index.ts' },
  ],
  invalid: [
    {
      code: "export * from './error.js';",
      filename: 'index.ts',
      errors: [{ messageId: 'forbidden' }],
    },
  ],
});

tester.run('no-import-meta-env', plugin.rules['no-import-meta-env'], {
  valid: [
    { code: 'const dev = import.meta.env.DEV;', filename: 'apps/web/src/lib/env.ts' },
    { code: 'const dev = import.meta.env.DEV;', filename: 'apps/web/vite.config.ts' },
    { code: 'const url = import.meta.url;', filename: 'apps/web/src/lib/foo.ts' },
  ],
  invalid: [
    {
      code: 'const dev = import.meta.env.DEV;',
      filename: 'apps/web/src/routes/__root.tsx',
      errors: [{ messageId: 'forbidden' }],
    },
  ],
});

tester.run('role-file-purity', plugin.rules['role-file-purity'], {
  valid: [
    {
      code: 'export const HEALTH_TIMEOUT_MS = 3_000;',
      filename: 'apps/api/src/api/health/health.constants.ts',
    },
    {
      code: "import type { DrizzleDb } from './database.types.js';\nexport type Foo = { db: DrizzleDb };",
      filename: 'apps/api/src/api/users/users.types.ts',
    },
    {
      code: "import type { ReactNode } from 'react';\nexport type Slot = { children: ReactNode };",
      filename: 'apps/web/src/features/users/model/users.types.tsx',
    },
  ],
  invalid: [
    {
      code: 'export const timeout = 3_000;',
      filename: 'apps/api/src/api/health/health.constants.ts',
      errors: [{ messageId: 'constantsUpperSnake' }],
    },
    {
      code: 'export type Bad = string;',
      filename: 'apps/api/src/api/health/health.constants.ts',
      errors: [{ messageId: 'constantsOnlyConst' }],
    },
    {
      code: 'export const helper = () => 1;',
      filename: 'apps/api/src/api/health/health.constants.ts',
      errors: [{ messageId: 'constantsNoFunction' }],
    },
    {
      code: 'export const NOT_A_TYPE = 1;',
      filename: 'apps/api/src/api/users/users.types.ts',
      errors: [{ messageId: 'typesOnlyTypes' }],
    },
    {
      code: "import { foo } from './foo.js';\nexport type Bar = typeof foo;",
      filename: 'apps/api/src/api/users/users.types.ts',
      errors: [{ messageId: 'typesOnlyTypes' }],
    },
    {
      code: 'export const fallback = <span />;',
      filename: 'apps/web/src/features/users/model/users.constants.tsx',
      errors: [{ messageId: 'constantsUpperSnake' }],
    },
  ],
});

tester.run('no-inline-defs-in-role-files', plugin.rules['no-inline-defs-in-role-files'], {
  valid: [
    {
      code: 'export class UsersService {}',
      filename: 'apps/api/src/api/users/users.service.ts',
    },
    {
      code: 'export function createAuth() { return {}; }',
      filename: 'apps/api/src/lib/better-auth/better-auth.factory.ts',
    },
    {
      code: 'export function toUser(user) { return { id: user.id }; }',
      filename: 'apps/api/src/api/users/users.mapper.ts',
    },
    {
      code: 'export const toManagedUser = (user) => ({ id: user.id });',
      filename: 'apps/api/src/api/users/admin/users-admin.mapper.ts',
    },
  ],
  invalid: [
    {
      code: 'const HEALTH_TIMEOUT_MS = 3_000;\nexport class DatabaseHealthIndicator {}',
      filename: 'apps/api/src/api/health/database.health-indicator.ts',
      errors: [{ messageId: 'noInlineConstant' }],
    },
    {
      code: 'type LocalOptions = { a: number };\nexport function createAuth(o: LocalOptions) { return o; }',
      filename: 'apps/api/src/lib/better-auth/better-auth.factory.ts',
      errors: [{ messageId: 'noInlineType' }],
    },
    {
      code: 'function helper() { return 1; }\nexport function createAuth() { return helper(); }',
      filename: 'apps/api/src/lib/better-auth/better-auth.factory.ts',
      errors: [{ messageId: 'noInlineHelper' }],
    },
    {
      code: 'export function helper() { return 1; }\nexport class UsersService {}',
      filename: 'apps/api/src/api/users/users.service.ts',
      errors: [{ messageId: 'noInlineHelper' }],
    },
    {
      code: 'function iso(date) { return date.toISOString(); }\nexport function toUser(user) { return iso(user.createdAt); }',
      filename: 'apps/api/src/api/users/users.mapper.ts',
      errors: [{ messageId: 'noInlineHelper' }],
    },
    {
      code: 'type Row = { id: string };\nexport function toUser(row: Row) { return row; }',
      filename: 'apps/api/src/api/users/users.mapper.ts',
      errors: [{ messageId: 'noInlineType' }],
    },
    {
      code: 'export function mapUser(user) { return user; }',
      filename: 'apps/api/src/api/users/users.mapper.ts',
      errors: [{ messageId: 'mapperName' }],
    },
    {
      code: 'export const userResponse = (user) => user;',
      filename: 'apps/api/src/api/users/users.mapper.ts',
      errors: [{ messageId: 'mapperName' }],
    },
    {
      code: 'const PAGE_SIZE = 20;\nexport function createSelectionColumn() { return PAGE_SIZE; }',
      filename: 'packages/table/src/columns/selection-column.factory.tsx',
      errors: [{ messageId: 'noInlineConstant' }],
    },
  ],
});

const CONTROLLER_FILE = 'apps/api/src/api/users/users.controller.ts';

tester.run('endpoint-owns-route', plugin.rules['endpoint-owns-route'], {
  valid: [
    {
      code: '@Controller()\nclass Users { @Endpoint(usersContract.me, docs) @AllowAnonymous() me() {} }',
      filename: CONTROLLER_FILE,
    },
    {
      // A file stream has no contract, so it stays a plain Nest route with its full path.
      code: "@Controller()\nclass Images { @Endpoint(usersContract.updateImage, docs) update() {} @Get('users/:userId/image/:fileName') image() {} }",
      filename: CONTROLLER_FILE,
    },
    {
      code: "@Controller({ host: 'admin.example.com' })\nclass Users { @Endpoint(usersContract.me, docs) me() {} }",
      filename: CONTROLLER_FILE,
    },
    {
      code: "@Controller({ path: 'health', version: VERSION_NEUTRAL })\nclass Health { @Get('live') @HttpCode(200) live() {} }",
      filename: 'apps/api/src/api/health/health.controller.ts',
    },
  ],
  invalid: [
    {
      code: "@Controller('users')\nclass Users { @Endpoint(usersContract.me, docs) me() {} }",
      filename: CONTROLLER_FILE,
      errors: [{ messageId: 'controllerPath' }],
    },
    {
      code: "@Controller(['users', 'people'])\nclass Users { @Endpoint(usersContract.me, docs) me() {} }",
      filename: CONTROLLER_FILE,
      errors: [{ messageId: 'controllerPath' }],
    },
    {
      code: "@Controller({ path: 'users' })\nclass Users { @Endpoint(usersContract.me, docs) me() {} }",
      filename: CONTROLLER_FILE,
      errors: [{ messageId: 'controllerPath' }],
    },
    {
      code: '@Controller()\nclass Users { @HttpCode(200) @Endpoint(usersContract.ban, docs) ban() {} }',
      filename: CONTROLLER_FILE,
      errors: [{ messageId: 'duplicateRoute', data: { name: 'HttpCode' } }],
    },
    {
      code: "@Controller()\nclass Users { @Endpoint(usersContract.me, docs) @Version('2') me() {} }",
      filename: CONTROLLER_FILE,
      errors: [{ messageId: 'duplicateRoute', data: { name: 'Version' } }],
    },
    ...['Get', 'Post', 'Put', 'Patch', 'Delete'].map((name) => ({
      code: `@Controller()\nclass Users { @Endpoint(usersContract.me, docs) @${name}('me') me() {} }`,
      filename: CONTROLLER_FILE,
      errors: [{ messageId: 'duplicateRoute', data: { name } }],
    })),
  ],
});

const COMPONENT_FILE = 'apps/web/src/features/posts/components/PostCard.tsx';

tester.run('no-raw-typography', plugin.rules['no-raw-typography'], {
  valid: [
    { code: "const a = 'type-small text-muted text-center font-mono';", filename: COMPONENT_FILE },
    { code: "const a = 'text-[var(--tint)] text-ink/80 text-balance';", filename: COMPONENT_FILE },
    { code: "const a = 'text-sm';", filename: 'packages/ui/src/components/x/X.spec.tsx' },
  ],
  invalid: [
    'text-sm',
    'text-sm/6',
    'text-[13px]',
    'text-[clamp(1rem,2vw,2rem)]',
    'sm:text-2xl',
    '[&>p]:text-xs',
    'leading-relaxed',
    'tracking-[0.2em]',
    'font-display',
    'font-semibold',
  ].flatMap((name) => [
    {
      code: `const a = 'mt-2 ${name} text-muted';`,
      filename: COMPONENT_FILE,
      errors: [{ messageId: 'forbidden', data: { name } }],
    },
    {
      code: `const a = \`mt-2 ${name} \${b}\`;`,
      filename: COMPONENT_FILE,
      errors: [{ messageId: 'forbidden', data: { name } }],
    },
  ]),
});

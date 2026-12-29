export const EXAMPLE_REPORT_LINE = 'the posts example (--example keeps it)';

export const EXAMPLE_MIGRATIONS = [
  'apps/api/drizzle/20261222100721_add_posts',
  'apps/api/drizzle/20261222152722_schedule_posts',
  'apps/api/drizzle/20261222154706_add_post_covers',
] as const;

export const EXAMPLE_PATHS = [
  ...EXAMPLE_MIGRATIONS,
  'apps/api/src/api/categories',
  'apps/api/src/api/posts',
  'apps/api/src/database/schema/categories.ts',
  'apps/api/src/database/schema/posts.ts',
  'apps/api/src/database/slug.utils.spec.ts',
  'apps/api/src/database/slug.utils.ts',
  'apps/web/src/features/categories',
  'apps/web/src/features/posts',
  'apps/web/src/routes/_app/posts',
  'packages/contracts/src/categories.contract.ts',
  'packages/contracts/src/posts.contract.ts',
  'packages/i18n/locales/ar/posts.json',
  'packages/i18n/locales/en/posts.json',
  'packages/i18n/locales/fr/posts.json',
  'packages/schemas/src/category.constants.ts',
  'packages/schemas/src/category.schema.spec.ts',
  'packages/schemas/src/category.schema.ts',
  'packages/schemas/src/category.types.ts',
  'packages/schemas/src/post.constants.ts',
  'packages/schemas/src/post.schema.spec.ts',
  'packages/schemas/src/post.schema.ts',
  'packages/schemas/src/post.types.ts',
  'packages/schemas/src/slug.constants.ts',
] as const;

export const EXAMPLE_SNIPPETS = {
  'apps/api/src/app.module.ts': [
    "import { CategoriesModule } from './api/categories/categories.module.js';\n",
    "import { PostsModule } from './api/posts/posts.module.js';\n",
    '    CategoriesModule,\n',
    '    PostsModule,\n',
  ],
  'apps/api/src/database/constraints.constants.ts': [
    /export const CATEGORY_NAME_CONSTRAINT .*\n/,
    /export const CATEGORY_SLUG_CONSTRAINT .*\n/,
    /export const POST_SLUG_CONSTRAINT .*\n/,
    /export const POST_COVER_CONSTRAINT .*\n/,
    /export const POST_CATEGORY_CONSTRAINT .*\n/,
  ],
  'apps/api/src/database/relations.ts': [
    "import { postRelations } from './schema/posts.js';\n",
    ', ...postRelations',
  ],
  'apps/api/src/database/schema/index.ts': [
    "export { categories } from './categories.js';\n",
    "export { postCategories, postRelations, posts, postStatus } from './posts.js';\n",
  ],
  'apps/web/src/lib/i18n/i18n.constants.ts': [
    /import arPosts .*\n/,
    /import enPosts .*\n/,
    /import frPosts .*\n/,
    ", 'posts'",
    ', posts: arPosts',
    ', posts: enPosts',
    ', posts: frPosts',
  ],
  'apps/web/src/shared/components/layout/HeaderNav.tsx': [
    '  ArticleIcon,\n',
    / *<HeaderNavLink icon=\{<ArticleIcon .*\n/,
  ],
  'packages/contracts/src/index.ts': [
    "export { categoriesContract } from './categories.contract.js';\n",
    "export { postsContract } from './posts.contract.js';\n",
  ],
  'packages/schemas/src/index.ts': [
    /export \{[^}]*\} from '\.\/category\.constants\.js';\n/,
    /export \{[^}]*\} from '\.\/category\.schema\.js';\n/,
    /export type \{[^}]*\} from '\.\/category\.types\.js';\n/,
    /export \{[^}]*\} from '\.\/post\.constants\.js';\n/,
    /export \{[^}]*\} from '\.\/post\.schema\.js';\n/,
    /export type \{[^}]*\} from '\.\/post\.types\.js';\n/,
    "export { SLUGGABLE_PATTERN } from './slug.constants.js';\n",
  ],
  'packages/schemas/src/error.constants.ts': [
    "  NAME_TAKEN: 'NAME_TAKEN',\n",
    "  CATEGORY_NOT_FOUND: 'CATEGORY_NOT_FOUND',\n",
    "  COVER_NOT_FOUND: 'COVER_NOT_FOUND',\n",
  ],
  'apps/api/README.md': [
    / {6}posts\.ts .*\n/,
    / {6}categories\.ts .*\n/,
    / {4}posts\/ .*\n/,
    / {4}categories\/ .*\n/,
    /## Posts\n[\s\S]*?\n(?=## )/,
  ],
  'apps/web/README.md': [/ {4}_app\/posts\/ .*\n/, /## Posts\n[\s\S]*?\n(?=## )/],
  'packages/i18n/README.md': [/ {4}posts\.json .*\n/],
} as const;

export const ROUTE_TREE = 'apps/web/src/routeTree.gen.ts';

export const EXAMPLE_ERROR_CODES = ['NAME_TAKEN', 'CATEGORY_NOT_FOUND', 'COVER_NOT_FOUND'] as const;

export const ERROR_CATALOGS = [
  'packages/i18n/locales/ar/errors.json',
  'packages/i18n/locales/en/errors.json',
  'packages/i18n/locales/fr/errors.json',
] as const;

export const COMMON_CATALOGS = [
  'packages/i18n/locales/ar/common.json',
  'packages/i18n/locales/en/common.json',
  'packages/i18n/locales/fr/common.json',
] as const;

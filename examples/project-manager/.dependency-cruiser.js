/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'no-circular-dependencies',
      comment: 'Keep the dependency graph acyclic.',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'no-unresolvable-dependencies',
      comment: 'Every imported module must resolve from the declaring workspace.',
      severity: 'error',
      from: {},
      to: {
        couldNotResolve: true,
        // Astro virtual modules and the generated Paraglide output have no
        // resolver here; TypeScript checks those imports instead.
        pathNot: '^(astro:|[$]paraglide/)',
      },
    },
    {
      name: 'no-unlisted-dependencies',
      comment: 'Runtime imports must be declared in the owning package manifest.',
      severity: 'error',
      from: { pathNot: '^packages/oxlint-config/plugins/.*[.]spec[.]mjs$' },
      to: { dependencyTypes: ['npm-no-pkg', 'npm-unknown'] },
    },
    {
      name: 'not-to-dev-dep',
      comment: 'Production source must not import devDependencies.',
      severity: 'error',
      from: {
        pathNot:
          '([.]spec|[.]test)[.]tsx?$|[.]config[.](?:ts|mts|mjs|js)$|[.]generator[.]ts$|^packages/oxlint-config/|^(?:apps|packages)/[^/]+/src/test/',
      },
      to: {
        dependencyTypes: ['npm-dev'],
        dependencyTypesNot: ['npm-peer'],
        preCompilationOnly: false,
      },
    },
    {
      name: 'no-duplicate-dep-types',
      comment: 'Do not list the same package in both dependencies and devDependencies.',
      severity: 'error',
      from: {},
      to: { moreThanOneDependencyType: true, dependencyTypesNot: ['type-only', 'npm-peer'] },
    },
    {
      name: 'not-to-deprecated',
      comment: 'Do not depend on deprecated npm packages.',
      severity: 'error',
      from: {},
      to: { dependencyTypes: ['deprecated'] },
    },
    {
      name: 'no-prod-imports-of-specs',
      comment: 'Production code must never import test files.',
      severity: 'error',
      from: { pathNot: '([.]spec|[.]test)[.]tsx?$' },
      to: { path: '([.]spec|[.]test)[.]tsx?$' },
    },

    // --- Workspace-level isolation ---
    {
      name: 'packages-do-not-import-apps-or-infra',
      comment: 'Shared packages are consumed by apps, never the other way around.',
      severity: 'error',
      from: { path: '^packages/' },
      to: { path: '^(?:apps|infra)/' },
    },
    {
      name: 'no-cross-app-imports',
      comment: 'Apps never import each other; promote shared code into packages/.',
      severity: 'error',
      from: { path: '^apps/([^/]+)/' },
      to: { path: '^apps/', pathNot: '^apps/$1/' },
    },
    {
      name: 'infra-is-isolated',
      comment: 'Infrastructure code does not import apps, and apps never import infra.',
      severity: 'error',
      from: { path: '^infra/' },
      to: { path: '^apps/' },
    },
    {
      name: 'tooling-is-isolated',
      comment:
        'Tooling reads and writes workspace files on disk; it never imports apps, packages or infra.',
      severity: 'error',
      from: { path: '^tooling/' },
      to: { path: '^(?:apps|packages|infra)/' },
    },
    {
      name: 'nothing-imports-tooling',
      comment: 'Apps, packages and infra never import tooling code.',
      severity: 'error',
      from: { path: '^(?:apps|packages|infra)/' },
      to: { path: '^tooling/' },
    },
    {
      name: 'apps-import-icons-through-ui',
      comment: 'Icons come from @project-manager/ui/icons so every app shares one set and version.',
      severity: 'error',
      from: { path: '^apps/' },
      to: { path: '(?:^|node_modules/)(?:@phosphor-icons/react|lucide-react)(?:/|$)' },
    },
    {
      name: 'apps-do-not-import-infra',
      comment: 'Apps must never import infrastructure code.',
      severity: 'error',
      from: { path: '^apps/' },
      to: { path: '^infra/' },
    },

    // --- Shared package DAG ---
    {
      name: 'leaf-packages-stay-leaves',
      comment: 'schemas, i18n, and utils must not depend on other workspace packages.',
      severity: 'error',
      from: { path: '^packages/(schemas|i18n|utils)/' },
      to: { path: '^packages/', pathNot: '^packages/$1/' },
    },
    {
      name: 'contracts-only-imports-schemas',
      comment: 'contracts may depend only on schemas within workspace packages.',
      severity: 'error',
      from: { path: '^packages/contracts/' },
      to: { path: '^packages/', pathNot: '^packages/(?:contracts|schemas)/' },
    },
    {
      name: 'table-only-imports-ui',
      comment: 'table may depend only on ui within workspace packages.',
      severity: 'error',
      from: { path: '^packages/table/' },
      to: { path: '^packages/', pathNot: '^packages/(?:table|ui)/' },
    },
    {
      name: 'ui-stays-presentational',
      comment:
        'ui is the design system; behaviour packages such as table build on it, not into it.',
      severity: 'error',
      from: { path: '^packages/ui/' },
      to: { path: '^packages/table/' },
    },

    // --- apps/api architecture ---
    {
      name: 'api-domains-do-not-import-vendors',
      comment:
        'A domain reads a capability from core/, never the SDK wrapper behind it. Swapping a ' +
        'provider must not reach apps/api/src/api.',
      severity: 'error',
      from: { path: '^apps/api/src/api/' },
      to: { path: '^apps/api/src/lib/' },
    },
    {
      name: 'api-domains-do-not-import-vendor-auth-sdk',
      comment: 'Domains must import auth decorators from core/auth, never vendor auth packages.',
      severity: 'error',
      from: { path: '^apps/api/src/api/' },
      to: { path: 'node_modules/(?:@thallesp/nestjs-better-auth|better-auth)' },
    },
    {
      name: 'api-domains-do-not-import-sibling-domains',
      comment: 'Keep API domains decoupled from each other.',
      severity: 'error',
      from: { path: '^apps/api/src/api/([^/]+)/' },
      to: { path: '^apps/api/src/api/', pathNot: '^apps/api/src/api/$1/' },
    },
    {
      name: 'api-domains-do-not-read-the-auth-secret',
      comment:
        'The better-auth slice carries BETTER_AUTH_SECRET; a domain reads the narrow slice it ' +
        'needs, such as auth-methods.config.ts.',
      severity: 'error',
      from: { path: '^apps/api/src/api/' },
      to: { path: '^apps/api/src/config/configs/better-auth[.]config[.]ts$' },
    },
    {
      name: 'api-controllers-do-not-import-database',
      comment: 'Controllers delegate data access to services, never Drizzle directly.',
      severity: 'error',
      from: { path: '^apps/api/src/.*[.]controller[.]ts$' },
      to: { path: '^apps/api/src/database/|node_modules/drizzle-orm' },
    },
    {
      name: 'api-framework-code-does-not-import-domains',
      comment: 'core/ is what every domain depends on, so it can know nothing about any of them.',
      severity: 'error',
      from: { path: '^apps/api/src/core/' },
      to: { path: '^apps/api/src/api/' },
    },
    {
      name: 'api-lib-does-not-import-core-or-domains',
      comment: 'lib/<vendor> wrappers stay independent of core/ and api/ domains.',
      severity: 'error',
      from: { path: '^apps/api/src/lib/' },
      to: { path: '^apps/api/src/(?:core|api)/' },
    },
    {
      name: 'api-lib-vendors-are-isolated',
      comment: 'One vendor integration under lib/ must not import another vendor under lib/.',
      severity: 'error',
      from: { path: '^apps/api/src/lib/([^/]+)/' },
      to: { path: '^apps/api/src/lib/', pathNot: '^apps/api/src/lib/$1/' },
    },
    {
      name: 'api-database-is-leaf',
      comment: 'database/ must never import api/, core/, or lib/.',
      severity: 'error',
      from: { path: '^apps/api/src/database/' },
      to: { path: '^apps/api/src/(?:api|core|lib)/' },
    },
    {
      name: 'api-config-is-leaf',
      comment: 'config/ must never import api/, core/, lib/, or database/.',
      severity: 'error',
      from: { path: '^apps/api/src/config/' },
      to: { path: '^apps/api/src/(?:api|core|lib|database)/' },
    },
    {
      name: 'api-no-direct-env-import',
      comment:
        'Read validated config slices via ConfigModule.forFeature, not config/env.ts directly.',
      severity: 'error',
      from: {
        path: '^apps/api/src/',
        pathNot: '^apps/api/src/(?:config/|lib/observe/|main[.]ts$|.*[.]spec[.]ts$)',
      },
      to: { path: '^apps/api/src/config/env[.]ts$' },
    },
    {
      name: 'api-no-runtime-import-of-cli-scripts',
      comment:
        'Generator, migrator and make-admin entrypoints are CLI-only and never imported by runtime code.',
      severity: 'error',
      from: { path: '^apps/api/src/', pathNot: '[.]spec[.]ts$' },
      to: {
        path: '^apps/api/src/(?:lib/better-auth/better-auth[.]generator|database/(?:migrate|make-admin))[.]ts$',
      },
    },
    {
      name: 'api-core-auth-stays-decoupled-from-redis-and-storage-config',
      comment:
        'core/auth uses core/cache abstractions and never imports @keyv/redis or storage config.',
      severity: 'error',
      from: { path: '^apps/api/src/core/auth/' },
      to: { path: '^apps/api/src/config/configs/storage[.]config[.]ts$|node_modules/@keyv/redis' },
    },

    // --- Frontend & mobile feature-sliced boundaries ---
    {
      name: 'frontend-lib-is-bottom-layer',
      comment:
        'lib/ holds app-wide infrastructure and must not import shared/, features/, or routes/.',
      severity: 'error',
      from: { path: '^apps/(web|mobile)/src/lib/' },
      to: { path: '^apps/$1/src/(?:shared|features|routes)/' },
    },
    {
      name: 'frontend-shared-is-feature-agnostic',
      comment: 'shared/ must not import features/ or routes/.',
      severity: 'error',
      from: { path: '^apps/(web|mobile)/src/shared/' },
      to: { path: '^apps/$1/src/(?:features|routes)/' },
    },
    {
      name: 'web-features-do-not-import-routes',
      comment: 'routes/ compose features, never the reverse.',
      severity: 'error',
      from: { path: '^apps/web/src/features/' },
      to: { path: '^apps/web/src/routes/' },
    },
    {
      name: 'no-cross-feature-imports',
      comment: 'Keep features isolated; promote cross-feature primitives into shared/ or lib/.',
      severity: 'error',
      from: { path: '^apps/([^/]+)/src/features/([^/]+)/' },
      to: { path: '^apps/$1/src/features/', pathNot: '^apps/$1/src/features/$2/' },
    },
    {
      name: 'frontend-feature-model-utils-are-pure',
      comment:
        'Feature model/ and utils/ must not depend on components/, hooks/, queries/, or api/.',
      severity: 'error',
      from: { path: '^apps/(web|mobile)/src/features/[^/]+/(?:model|utils)/' },
      to: { path: '^apps/$1/src/features/[^/]+/(?:components|hooks|queries|api|screens)/' },
    },
    {
      name: 'frontend-feature-api-does-not-import-ui',
      comment: 'Feature api/ modules must not import components, screens, hooks, or queries.',
      severity: 'error',
      from: { path: '^apps/(web|mobile)/src/features/[^/]+/api/' },
      to: { path: '^apps/$1/src/features/[^/]+/(?:components|screens|hooks|queries)/' },
    },
    {
      name: 'astro-bottom-layers-stay-clean',
      comment: 'Astro i18n/ and lib/ must not import features/, components/, layouts/, or pages/.',
      severity: 'error',
      from: { path: '^apps/([^/]+)/src/(?:i18n|lib)/' },
      to: { path: '^apps/$1/src/(?:features|components|layouts|pages)/' },
    },

    // --- File-role leaf invariants ---
    {
      name: 'constants-files-are-leaves',
      comment: 'Constants files may only import other constants/types or shared leaf packages.',
      severity: 'error',
      from: { path: '[.]constants[.]ts$' },
      to: {
        path: '^(?:apps|packages)/',
        pathNot: '[.](?:constants|types)[.]ts$|^packages/(?:schemas|i18n)/(?:dist|locales)/',
      },
    },
    {
      name: 'types-files-only-import-types',
      comment: 'Type declaration files must never introduce runtime imports.',
      severity: 'error',
      from: { path: '[.]types[.]ts$' },
      to: { preCompilationOnly: false },
    },
    {
      name: 'schema-files-are-pure',
      comment: 'Schema files may only depend on other schemas, constants, or types within apps.',
      severity: 'error',
      from: { path: '[.]schema[.]ts$' },
      to: { path: '^apps/', pathNot: '[.](?:schema|constants|types)[.]ts$' },
    },
  ],
  options: {
    // Skip app and tooling build output, which mirrors source and inflates the graph, and the
    // tooling bin shims that only import that output (absent in CI, where tooling is not built).
    // packages/*/dist is kept: it is what consumers actually resolve to, so
    // excluding it would silently drop every shared-package edge.
    exclude: {
      path: '^apps/[^/]+/(dist|[.]astro|[.]expo|src/[.]generated|src-tauri/target)/|^tooling/[^/]+/(bin|dist)/|(^|/)coverage/',
    },
    doNotFollow: { path: ['node_modules'] },
    moduleSystems: ['cjs', 'es6'],
    tsPreCompilationDeps: 'specify',
    // One tsconfig for the whole cruise: `$/*` covers web and showcase (disjoint paths), `~/*`
    // the docs app, whose files share names with the showcase's, and `@/*` mobile, so paths never
    // collide across apps.
    tsConfig: { fileName: 'tsconfig.depcruise.json' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
      extensions: ['.ts', '.tsx', '.mjs', '.js', '.jsx'],
      mainFields: ['module', 'main', 'types', 'typings'],
    },
  },
};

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
      from: {},
      to: { dependencyTypes: ['npm-no-pkg', 'npm-unknown'] },
    },
    {
      name: 'packages-do-not-import-apps',
      comment: 'Shared packages are consumed by apps, never the other way around.',
      severity: 'error',
      from: { path: '^packages/' },
      to: { path: '^apps/' },
    },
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
      name: 'api-framework-code-does-not-import-domains',
      comment: 'core/ is what every domain depends on, so it can know nothing about any of them.',
      severity: 'error',
      from: { path: '^apps/api/src/core/' },
      to: { path: '^apps/api/src/api/' },
    },
    {
      name: 'api-does-not-import-other-apps',
      severity: 'error',
      from: { path: '^apps/api/' },
      to: { path: '^apps/(?:admin|mobile|showcase|web)/' },
    },
    {
      name: 'web-does-not-import-other-apps',
      severity: 'error',
      from: { path: '^apps/web/' },
      to: { path: '^apps/(?:admin|api|mobile|showcase)/' },
    },
    {
      name: 'showcase-does-not-import-other-apps',
      severity: 'error',
      from: { path: '^apps/showcase/' },
      to: { path: '^apps/(?:admin|api|mobile|web)/' },
    },
    {
      name: 'admin-does-not-import-other-apps',
      severity: 'error',
      from: { path: '^apps/admin/' },
      to: { path: '^apps/(?:api|mobile|showcase|web)/' },
    },
    {
      name: 'mobile-does-not-import-other-apps',
      severity: 'error',
      from: { path: '^apps/mobile/' },
      to: { path: '^apps/(?:admin|api|showcase|web)/' },
    },
  ],
  options: {
    // Skip app build output, which mirrors source and inflates the graph.
    // packages/*/dist is kept: it is what consumers actually resolve to, so
    // excluding it would silently drop every shared-package edge.
    exclude: { path: '^apps/[^/]+/(dist|[.]astro|[.]expo|src/[.]generated)/|(^|/)coverage/' },
    doNotFollow: { path: ['node_modules'] },
    moduleSystems: ['cjs', 'es6'],
    // One tsconfig for the whole cruise: `$/*` lists every app that declares the
    // alias, tried in order. A path that exists in two apps under the same name
    // would resolve to the first one and trip a cross-app rule, loudly.
    tsConfig: { fileName: 'tsconfig.depcruise.json' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
      extensions: ['.ts', '.tsx', '.mjs', '.js', '.jsx'],
      mainFields: ['module', 'main', 'types', 'typings'],
    },
  },
};

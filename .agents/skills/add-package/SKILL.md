---
name: add-package
description: Add a shared workspace package under packages/ in the stack88 monorepo — package.json, tsconfigs, oxlint, Vitest, the public index, its place in the dependency-cruiser package DAG, and the docs that list packages. Use when promoting code out of an app into a new @stack88/* package, or when giving the reserved packages/utils its first build.
---

# Add a workspace package

`packages/schemas` is the reference for a plain TypeScript package; `packages/table` for one with
React components. Copy from whichever matches, then change the names.

## 0. Decide whether it should exist

- Promote code into a package only when a **second app** needs it. Until then it stays in the app
  (`lib/`, `shared/`, or `features/<domain>/utils/`).
- Nothing app-specific goes in a package: no routes, no app env, no app config, no domain rules
  that belong to one app.
- Pure, framework-independent helpers go in the existing `packages/utils` (read its README: it is an
  empty boundary that gets a build the day its first helper arrives). Domain bounds go in
  `@stack88/schemas`. State, URL sync and data wiring for UI go in a behaviour package such as
  `table`, never in `ui`.

## 1. `packages/<name>/package.json`

Mirror `packages/schemas/package.json`:

```json
{
  "name": "@stack88/<name>",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "description": "<one sentence>",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    }
  },
  "files": ["dist"],
  "scripts": {
    "build": "tsc -p tsconfig.build.json",
    "dev": "tsc -p tsconfig.build.json --watch --preserveWatchOutput",
    "lint": "pnpm exec oxlint --type-aware .",
    "test": "vitest run",
    "typecheck": "tsc --noEmit",
    "clean": "rm -rf dist tsconfig.tsbuildinfo"
  },
  "devDependencies": {
    "@stack88/oxlint-config": "workspace:*",
    "@stack88/ts-config": "workspace:*",
    "typescript": "<same as packages/schemas>",
    "vitest": "<same as packages/schemas>"
  }
}
```

- Entry points are declared only through `exports` (no `main`/`types` fields). Add a subpath per
  extra entry, as `contracts` does for `./client` and `ui` for `./icons`.
- `typescript`: the shared packages are on the 7.x line (see AGENTS.md › "Two TypeScript lines").
  Copy the exact version string from `packages/schemas/package.json`; use `apps/api`'s `~6.0.3`
  only if a tool the package needs caps its `typescript` peer below 7.
- React packages put `react`/`react-dom` in `peerDependencies` and in `devDependencies`, plus the
  test libraries `packages/table` uses.
- If the package ships Tailwind classes, add `styles.css` containing `@source './dist';`, export
  `"./styles.css": "./styles.css"`, add it to `files`, set `"sideEffects": ["*.css"]`, and import it
  from the consuming app's `src/styles/global.css` (as `@stack88/table/styles.css` is).

## 2. TypeScript configs

`tsconfig.json` (typecheck, specs included):

```json
{
  "extends": "@stack88/ts-config/node.json",
  "compilerOptions": {
    "declaration": true,
    "erasableSyntaxOnly": true,
    "outDir": "./dist",
    "types": []
  },
  "include": ["src/**/*.ts", "vitest.config.ts"],
  "exclude": ["node_modules", "dist"]
}
```

`tsconfig.build.json` (what `build` emits):

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "declarationMap": true,
    "rootDir": "./src"
  },
  "exclude": ["node_modules", "dist", "**/*.spec.ts", "vitest.config.ts"]
}
```

- Use `node.json` for anything `apps/api` may import (NodeNext). A React package extends `web.json`
  instead and adds `"noEmit": false` and `*.tsx` to `include` (see `packages/table`).
- Write relative imports with a `.js` extension (`./foo.utils.js`) in every package, so the emitted
  `dist/` loads under Node ESM as well as in bundlers.

## 3. Lint and tests

`.oxlintrc.json` (the name oxlint auto-discovers):

```json
{
  "extends": ["../../packages/oxlint-config/base.json"],
  "overrides": [
    {
      "files": ["src/index.ts"],
      "rules": { "oxc/no-barrel-file": "off" }
    }
  ]
}
```

Use `node.json` if the package uses Node APIs, `web.json` for React. `vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.spec.ts'],
    passWithNoTests: true,
  },
});
```

A React package uses `environment: 'happy-dom'` and a setup file, as `packages/table` does.

## 4. Source and public entry

- Role-suffixed files under `src/` (`*.constants.ts`, `*.types.ts`, `*.utils.ts`, …, see AGENTS.md),
  each with a colocated `*.spec.ts`.
- `src/index.ts` is the only barrel: explicit named exports with inline `type` modifiers, never
  `export *`:

  ```ts
  export { formatBytes } from './bytes.utils.js';
  export type { ByteUnit } from './bytes.types.js';
  ```

- `README.md`: what belongs in the package, what does not, and how apps consume it. Every package
  has one.

## 5. Wire it into the workspace

1. **Dependency DAG** — `.dependency-cruiser.js`, section `// --- Shared package DAG ---`. Every
   package has its place declared there:
   - a leaf (no workspace package imports): add its name to `leaf-packages-stay-leaves`
     (`^packages/(schemas|i18n|utils)/`);
   - otherwise add a rule named `<name>-only-imports-<deps>`, copied from
     `contracts-only-imports-schemas`, whose `pathNot` lists the package and the packages it may
     import;
   - if an existing package must never import the new one, add a rule like `ui-stays-presentational`;
   - if `*.constants.ts` files may import it, add it to `constants-files-are-leaves`'s `pathNot`.
2. **Consumers** — add `"@stack88/<name>": "workspace:*"` to `dependencies` of each app that
   imports it, then `pnpm install`. Consumers read `dist/`, so build the package before their
   typecheck; root `pnpm dev` runs the package's `dev` watcher.
3. **Nothing to change** (checked, already generic): `pnpm-workspace.yaml` (`packages/*`),
   `turbo.json` (`build` outputs `dist/**` and depends on `^build`), CI (builds `./packages/*`),
   `tsconfig.depcruise.json` (includes `packages/*/src`; packages have no path alias), and
   `knip.json` (knip follows `exports`; add a `workspaces` entry only for files nothing imports,
   like `packages/oxlint-config/plugins`). `tooling/create` lists no packages: its rename transform
   rewrites the `@stack88` scope everywhere.
4. **Docs that list packages** — update each in the same change:
   - `AGENTS.md`: the `packages` line of the repository map, the "Shared package DAG" bullet under
     Boundaries, and the package list in "Two TypeScript lines";
   - `README.md`: "Workspace layout" and the README links in "Where things live";
   - `apps/docs/src/content/docs/index.md`: the packages table.

## 6. Verify

```bash
pnpm install
pnpm --filter @stack88/<name> build
pnpm --filter @stack88/<name> lint && pnpm --filter @stack88/<name> typecheck && pnpm --filter @stack88/<name> test
pnpm check
```

`pnpm check` runs `knip` (unused exports or dependencies) and `depcruise` (the DAG rule from step 5),
which per-package commands do not.

# @monostack-kit/admin

An empty React 19 + Vite 8 scaffold for the internal admin application. It builds, lints and
typechecks; `App.tsx` returns `null`, so there is nothing on the page yet.

```sh
pnpm --filter @monostack-kit/admin dev        # http://localhost:5173
pnpm --filter @monostack-kit/admin build      # -> dist/
pnpm --filter @monostack-kit/admin typecheck
pnpm --filter @monostack-kit/admin run clean  # dist
```

`run` is required for `clean` only: pnpm 11 has a built-in `clean` command that shadows the script
under a filter.

## What is here

```text
index.html
vite.config.ts     the React plugin, nothing else
tsconfig.json      extends @monostack-kit/ts-config/web.json
.oxlintrc.json     extends @monostack-kit/oxlint-config/web.json
src/main.tsx       mounts <App /> on #root
src/App.tsx        returns null
```

## The conventions it will follow

When work starts here, mirror `apps/web` rather than inventing a second set of rules — see
[`apps/web/README.md`](../web/README.md) for the detail:

- TanStack Router with file-based routing under `src/routes/`; routes compose features and never
  implement them. `routeTree.gen.ts` is committed and never hand-edited.
- Product code in `src/features/<domain>/{api,components,hooks,model,utils}`, cross-feature UI in
  `src/shared/`, app-wide infrastructure in `src/lib/`.
- The `$/*` alias for `./src/*`, declared in `tsconfig.json`, `vite.config.ts` and any test config,
  plus the root `tsconfig.depcruise.json` so dependency-cruiser can resolve it.
- Environment read only through a Zod-validated `src/lib/env.ts`.
- Tailwind v4 with `@monostack-kit/tailwind-config`, and a `tailwindStylesheet` override in the root
  `.prettierrc.json` pointing at this app's CSS entry.

## Intentionally not there

No router, no query client, no auth, no Tailwind, no tests, no `.env.example` — nothing reads the
environment yet. Add each one with the first feature that needs it, not ahead of it.

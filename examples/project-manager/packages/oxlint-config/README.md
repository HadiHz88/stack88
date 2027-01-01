# @project-manager/oxlint-config

Shared Oxlint presets and custom architecture lint rules (`plugins/architecture.plugin.mjs`).
`base.json` sets strict type-aware correctness, complexity/size caps (`max-lines: 150`,
`max-lines-per-function: 60`, `complexity: 10`, `max-classes-per-file: 1`), `denyWarnings: true`,
`reportUnusedDisableDirectives: "error"`, and the four custom `arch/*` rules (`no-wildcard-reexport`,
`no-import-meta-env`, `role-file-purity`, `no-inline-defs-in-role-files`). The role rules read the
`*.<role>.ts` suffix from `AGENTS.md`, in `.ts` and `.tsx` files alike, and require a mapper's
exports to be named `to<Target>`. The environment presets extend it:

- `node.json` — `env.node`, `node/no-process-env`, `unicorn/no-process-exit`, kebab-case filenames;
  used by the API, `infra`, and `packages/i18n`.
- `web.json` — `env.browser` + `env.node`, `react`, `react-perf`, `jsx-a11y`,
  `import/no-relative-parent-imports`, and role-based filename casing; used by `apps/web`.
- `astro.json` — `env.browser` + `env.node`, `typeAware: false` (paired with `astro check`),
  `import/no-relative-parent-imports`, and `.astro` PascalCase rules; used by `apps/showcase`.
- `react-native.json` — `react`, `react-perf`, `node/no-process-env`,
  `import/no-relative-parent-imports`, and role-based filename casing; used by `apps/mobile`.

A fifth rule, `arch/endpoint-owns-route`, is turned on by `apps/api/.oxlintrc.json` alone. In a class
with an `@Endpoint` handler, it rejects a path on `@Controller()`, and it rejects `@Get`, `@Post`,
`@Put`, `@Patch`, `@Delete`, `@HttpCode` and `@Version` on the same handler. A plain Nest route
beside them is allowed: a file stream has no contract, so it spells out its full path.

A sixth, `arch/no-raw-typography`, is on in the web and Astro apps. It rejects raw
type classes (`text-sm`, `font-semibold`, `leading-*`, `tracking-*`) in any string, in favour of the
text roles of `@project-manager/tailwind-config`; `font-mono` alone is allowed. Oxlint reads only the
frontmatter of an `.astro` file, not its markup.

A workspace extends one with a relative path, because oxlint resolves `extends` as a file path, not
as a package specifier:

```json
{ "extends": ["../../packages/oxlint-config/web.json"] }
```

**The file name is load-bearing.** oxlint 1.x auto-discovers only `.oxlintrc.json`, and the lint
scripts pass no `--config` flag. A config named anything else — `oxlint.json`, `oxlintrc.json` — is
silently ignored: the command still exits 0, having checked nothing but oxlint's defaults.

Run the architecture plugin's `RuleTester` suite with `pnpm --filter @project-manager/oxlint-config test`.
Turborepo tracks `packages/oxlint-config/*.json` and `packages/oxlint-config/plugins/*` in
`globalDependencies`, so editing a preset or rule invalidates every cached `lint` result.

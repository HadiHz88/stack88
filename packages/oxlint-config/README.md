# @monostack-kit/oxlint-config

Shared oxlint presets. `base.json` holds the rules and the ignore list (`dist`, `.astro`, `.expo`,
`coverage`); the other three only add the globals for an environment:

- `node.json` — `env.node`; used by the API and `infra`.
- `web.json` — `env.browser` and `env.node` (config files in a web app run in Node); used by web,
  admin and showcase.
- `react-native.json` — no env of its own; used by mobile.

A workspace extends one with a relative path, because oxlint resolves `extends` as a file path, not
as a package specifier:

```json
{ "extends": ["../../packages/oxlint-config/web.json"] }
```

**The file name is load-bearing.** oxlint 1.x auto-discovers only `.oxlintrc.json`, and the lint
scripts are a plain `oxlint .` (or `oxlint src`) with no `--config` flag. A config named anything
else — `oxlint.json`, `oxlintrc.json` — is silently ignored: the command still exits 0, having
checked nothing but oxlint's defaults. If a rule in `base.json` seems not to fire, check the file
name first.

Rules are deliberately few: two TypeScript rules on top of oxlint's defaults. Add one here only when
it should apply everywhere; an app-specific rule goes in that app's own `.oxlintrc.json`. Turborepo
tracks `packages/oxlint-config/*.json` in `globalDependencies`, so editing a preset invalidates every
cached `lint` result.

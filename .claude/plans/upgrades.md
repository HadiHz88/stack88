# Upcoming upgrades

Planned on 2026-12-07; nothing below has started. Each section is one pull request into `dev`.

## 1. Move to Node 26

Dependabot's #55 bumps `@types/node` 24 → 26 and passes CI, but on its own it types Node 26 APIs
against a Node 24 runtime. Land it as part of this move instead, then close #55. Already pressing:
on 24.14.1 locally, pnpm warns that `@angular-devkit/*` 22.2 (pulled in by the Nest CLI) wants
`^24.15.0 || >=26.0.0`.

- [ ] `.nvmrc` 24 → 26 (CI, `release.yml` and Cloudflare Pages read it)
- [ ] Root `package.json` `engines.node` → `>=26.0.0 <27.0.0`
- [ ] `@types/node` → `^26` in every workspace that has it (today a mix of `^24.0.0` and
      `^24.13.3`): `apps/api`, `infra`, `packages/i18n`, `packages/table`, `packages/ui`,
      `tooling/cli`, `tooling/create`
- [ ] `apps/api/Dockerfile` and `apps/web/Dockerfile` → `node:26-slim`
- [ ] Docs: `README.md` (Node 24 line), `CONTRIBUTING.md`, `.github/ISSUE_TEMPLATE/bug_report.yml`
      (description and placeholder), `apps/docs/src/content/docs/getting-started.md`,
      `apps/docs/src/i18n/translations/{en,fr,ar}/home.json`
- [ ] `.github/dependabot.yml`: ignore `@types/node` semver-major, with a note that it follows
      `.nvmrc`
- [ ] Leave `tooling/create` `engines` at `>=24.0.0`: the scaffolder itself does not need Node 26
- [ ] Verify: `nvm use`, fresh install, `pnpm check`, `pnpm test:gate`, and start `apps/mobile` once
      (Expo 57 on Node 26 is unconfirmed)
- [ ] Close #55

## 2. TypeScript 7 (wait for 7.1 stable and Astro)

Dependabot's #54 (6.0.3 → 7.0.2) fails because TypeScript 7.0 ships only `tsc`, with no JavaScript
compiler API. `@stack88/cli` uses that API in `tooling/cli/src/files/source-edit.utils.ts`, and
`@astrojs/check` (peer `typescript ^5 || ^6`) cannot run on 7.0 at all. TypeScript 7.1 (RC on
2026-12-04, stable expected around mid-December) adds a new API and "content mappers" for Astro,
Vue and Svelte. Astro has a pull request for it, but no released `@astrojs/check` uses it yet.

Now:

- [ ] Close #54
- [ ] `.github/dependabot.yml`: ignore `typescript` semver-major, noting it lifts once
      `@astrojs/check` supports TypeScript 7

Later, once TypeScript 7.1 is stable and `@astrojs/check` (apps/docs, apps/showcase) supports it:

- [ ] Bump `typescript` to `~7.1` in every workspace
- [ ] `tooling/cli`: either port `source-edit.utils.ts` to the 7.1 entry points (`typescript/sync`,
      `typescript/ast`, `typescript/ast/is`) or pin that workspace alone to the compat package
      (`"typescript": "npm:@typescript/typescript6"`)
- [ ] `tsconfig.depcruise.json`: drop `baseUrl` (removed in 7.0) and make `paths` root-relative
- [ ] `types` now defaults to `[]`: check the tsconfigs that do not set it (`apps/web`,
      `apps/mobile`, the Astro apps, `infra`) still see their globals
- [ ] Remove the Dependabot ignore
- [ ] Verify: `pnpm check` and `pnpm test:gate`

Already fine under 7.0: `strict`, `module` / `moduleResolution` (`NodeNext`, `Bundler`), explicit
`target`, and oxlint's type-aware mode, which already runs on the Go compiler.

## 3. Git hooks with husky

No hooks today; CI is the only gate. Add husky + lint-staged with a pre-commit hook only.

- [ ] Add `husky` and `lint-staged` as root dev dependencies, `"prepare": "husky"`
- [ ] `.husky/pre-commit` runs `lint-staged`: `prettier --write` and `oxlint` on staged files only
      (the full `pnpm check` is too slow for a hook)
- [ ] No commit-msg hook: topic branches are squashed, and `pr-title.yml` already checks the only
      message that reaches `master`
- [ ] It ships in every scaffolded project: confirm the `create-stack88` git step runs before
      install, and that `husky` exits cleanly when the user skips git (no `.git` folder)
- [ ] One sentence in `README.md` on why the hook exists (AGENTS.md: new dependencies need a reason)
- [ ] Verify: a commit with a misformatted file gets fixed or rejected, and `pnpm check` passes

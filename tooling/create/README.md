# create-monostack-kit

The scaffolder for this template, published to npm. It downloads the template at the tag that
matches its own version, removes the apps you do not want, renames the workspace, and optionally
writes `.env` files, installs and commits. It never ships inside the projects it creates.

```sh
pnpm create monostack-kit acme-app                         # asks for everything it was not told
pnpm create monostack-kit acme-app --apps api,web -y --install --git --env
pnpm create monostack-kit --here                           # in a copy made with "Use this template"
```

Every prompt has a flag (`--help` lists them). With `-y`, or without a terminal, it never prompts:
all apps and the desktop shell stay, the scope is `@<name>`, and nothing runs after the files are
written unless `--env`, `--install` or `--git` asks for it. `--dry-run` does the whole job in a
temporary directory, prints the report and deletes it.

## What it does, in order

1. **Fetch** — `github:HadiHz88/monostack-kit#v<version>` through giget, skipping `tooling/create`.
   `--template` takes another giget source or a local checkout (`--template .` while working on the
   scaffolder itself; it copies the tracked and untracked files, like the tarball would).
2. **Template-only files** — `tooling/create` and the release workflow go, with the knip entry.
3. **Dropped apps** — the app directory, plus every root config that names it: `knip.json`,
   `tsconfig.depcruise.json`, `.prettierrc.json`, `turbo.json` build env, `.claude/launch.json`,
   `ci.yml`, `pnpm-workspace.yaml`, and for `api` also `compose.yaml` and the `services:*` scripts.
   Packages always stay. Docs are not edited; the report lists the ones that still mention a dropped
   app.
4. **Desktop shell** — `src-tauri/`, the `desktop:*` scripts, `@tauri-apps/cli` and the README
   section. The browser-safe desktop code in `apps/web/src` stays.
5. **Rename** — `@monostack-kit` → scope, `monostack-kit` → name, `monostack_kit` → snake name, in
   every text file; changed files are reformatted because the line widths moved.
6. **Set up** — `.env` from each kept app's `.env.example` (with a fresh `BETTER_AUTH_SECRET`),
   `pnpm install`, then `git init` and one commit when git knows who you are.

## Keeping it in step with the template

The transforms name exact files, keys and snippets, and fail with "The template changed" when one is
missing instead of silently skipping it. `scaffold.transform.spec.ts` runs them against this
checkout, so a template change that breaks a transform fails `pnpm test` in the same commit.

The prompt components are copies of the ones in `tooling/cli`: this package is published on its own
and cannot depend on a private workspace. A shared, published UI package is the upgrade path if they
grow.

## Releasing

A release is a tag. The scaffolder fetches the template at `v<its own version>`, so the tag carries
both the template and the scaffolder that points at it:

```sh
pnpm --filter create-monostack-kit exec npm version 0.2.0 --no-git-tag-version
git commit -am "chore(create): release 0.2.0"
git tag v0.2.0 && git push origin master v0.2.0
```

`.github/workflows/release.yml` runs on the tag, refuses it if it does not match `package.json`,
checks the package, and publishes it through npm trusted publishing with provenance — no npm token
in the repository. Trusted publishing is configured on npmjs.com for a package that already exists,
so the very first version is published by hand (`pnpm pack`, then `npm publish <tarball>`), after
which the package's settings name `HadiHz88/monostack-kit` and `release.yml` as its trusted
publisher.

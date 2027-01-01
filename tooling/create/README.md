# @stack88/create

The scaffolder for the [stack88](https://stack88.hadihz.me) template.
[Getting started](https://stack88.hadihz.me/docs/getting-started/) walks through a first project. From
a checkout, build it and run `node tooling/create/bin/create.js` with the same flags.
It downloads the template at the tag that matches its own version, removes the apps you do not want,
renames the workspace, and optionally writes `.env` files, installs and commits. It never ships
inside the projects it creates.

```sh
pnpm create @stack88                                 # asks for the name, creates ./<name>
pnpm create @stack88 acme-app                        # names it after the directory, asks the rest
pnpm create @stack88 acme-app --apps api,web -y --install --git --env
pnpm create @stack88 acme-app --languages en          # English only, without the French and Arabic copy
pnpm create @stack88 acme-app --small                 # the API and the web app, with one way to sign in
pnpm create @stack88 acme-app --example               # keeps the posts example to read
pnpm create @stack88 --here                          # in a copy made with "Use this template"
```

Every prompt has a flag (`--help` lists them). With `-y`, or without a terminal, it never prompts:
all apps, languages and the desktop shell stay, the posts example goes, the scope is `@<name>`, and nothing runs after the files are
written unless `--env`, `--install` or `--git` asks for it. `--dry-run` does the whole job in a
temporary directory, prints the report and deletes it.

The scaffolder itself runs on Node 24 or later, but a project needs the version in `.nvmrc`. On any
other it says so before the first question and puts the switch among the next steps.

## What it does, in order

1. **Fetch** — `github:HadiHz88/stack88#v<version>` through giget, skipping `tooling/create`.
   `--template` takes another giget source or a local checkout (`--template .` while working on the
   scaffolder itself; it copies the tracked and untracked files, like the tarball would).
2. **Template-only files** — `tooling/create`, the release, Dependabot auto-merge and new-project workflows,
   the release-please config and manifest, `CHANGELOG.md`, `ROADMAP.md`, `SECURITY.md`,
   `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, the issue forms, the pull request template and the `git-workflow` skill go,
   with the knip entry, the root `version` and the root README's `<!-- template-only -->` block
   (badges and the pitch): they describe this repository, not the new one. Its "Using this
   template" section goes too, and so does every line of the README, `AGENTS.md` and the shipped
   skills about `apps/docs`, `tooling/create` or release-please, each cut by an exact snippet in
   `template-only.constants.ts`. Dependabot and the PR title check stay: they serve any project.
   `dependabot.yml` loses its `target-branch: dev`, since a new project has no `dev` branch, and its
   separate security entry folds back into the main one.
3. **Posts example** — unless `--example` keeps it (see below). It is never offered without the API.
4. **Dropped languages** — their catalogs, the showcase's copy and sample posts, and the lines that
   list them (see [Languages](#languages)).
5. **Dropped apps** — the app directory, plus every root config that names it: `knip.json`,
   `tsconfig.depcruise.json`, `.prettierrc.json`, `turbo.json` build env, `.claude/launch.json`,
   `ci.yml`, `pnpm-workspace.yaml`, and for `api` also `compose.yaml` and the `services:*` scripts.
   The browser tests need both `api` and `web`: without either, `browser-tests.transform.ts` removes
   them, their scripts, `compose.browser.yaml` and their CI job.
   Without `web` and `showcase`, `knip.json` also ignores the theme's fonts, which knip can only
   trace through a Tailwind app.
   Packages always stay.
6. **Desktop app** — `src-tauri/`, and everything that is there only for it: the `desktop:*` scripts
   and `@tauri-apps/cli`, the `lib/desktop*` files of the web app and each line that calls them,
   `VITE_WEB_URL`, and in the API the bearer token sign-in, its tests and the `tauri://` origins.
   `desktop*.constants.ts` lists each cut. A project without the web app has no desktop app either.
7. **Smaller start** — with `--small`, the web app's extra sign-in screens and its component catalogue
   (see [A smaller start](#a-smaller-start)).
8. **Docs of dropped apps** — the root README, `AGENTS.md` and the shipped skills lose what they say
   about them, and a skill goes, with its `skills-lock.json` entry, once no app it serves is kept.
   `dropped-*.constants.ts` lists each cut by app. The report names any other document that still
   mentions a dropped app.
9. **Title** — the name people read, from `--title` or the kebab-case name as words (`my-app` gives
   "My App"). `title.constants.ts` lists every place: `appName` in the catalogs, which the web app
   and the emails use, the page title, authenticator apps and passkeys, the API docs, the desktop
   and mobile app names, and the showcase's brand.
10. **Rename** — `@stack88` → scope, `stack88_` → snake name (the database names), `stack88` →
    name, in every text file; changed files are reformatted because the line widths moved.
11. **Set up** — `.env` from each kept app's `.env.example` (with a fresh `BETTER_AUTH_SECRET`),
    `git init`, `pnpm install` (whose `prepare` script installs the pre-commit hook, so it needs the
    `.git` folder first), then one commit, made with `--no-verify`, when git knows who you are. That
    commit needs a lockfile in step with the trimmed, renamed workspace: without `--install` it runs
    `pnpm install --lockfile-only` first, and if that fails it leaves the repository without a
    commit rather than commit a lockfile the first `--frozen-lockfile` install rejects. Inside another
    repository the question starts on No, since a nested one is rarely wanted. The install
    runs `--lockfile-only` first, so the lockfile drops the removed apps' packages, then
    installs from it with `--reporter=ndjson` and draws a progress bar: linked packages against the
    lockfile's `snapshots:` count, less the platform packages pnpm skips. pnpm's own output is not
    shown; its error message is, when the install fails.

## The posts example

Posts and categories live in the template so its own checks keep them right, but a new project
starts without them. `example.constants.ts` lists all of it: the paths to delete, the lines to cut
from the files that register it, its error codes and its routes in the web app's generated route tree
(the `AppPosts` ones; another route prefix needs its own `dropRoutes` call). When the example gains a file, a line in a
shared file or an error code, add it there; the scaffold spec looks for what was left behind.

Its migrations have to stay the newest ones in `apps/api/drizzle/`. A later migration's snapshot
would include the example's tables and name the example's migration as its parent, which a project
without the example does not have. So when the template's own schema changes:

1. Move the folders `EXAMPLE_MIGRATIONS` lists out of `apps/api/drizzle/` and cut the example's lines
   out of `database/schema/index.ts` and `relations.ts`.
2. Run `pnpm --filter @stack88/api db:generate --name <change>` for the template's change, and rename
   its folder to a time just before the example's first migration.
3. Put everything back. In the example's first `snapshot.json`, replace the id in `prevIds` with the
   new snapshot's `id`, so the chain runs through it.
4. `db:generate` must then find no changes, and `drizzle-kit check` no problems.

The spec fails while the example's migrations are not the last. A database that already ran them
picks the new one up with `db:migrate`, since Drizzle applies whichever it has not seen.

## A smaller start

`--small` changes two things. The defaults become the API and the web app, in English, without the
desktop shell, and each can still be set by its own flag. And `keepSmall` takes the web app down to
email and password sign-in, without the `/ui` catalogue.

`small-paths.constants.ts` lists the files and routes that go, and `small-code`, `small-auth-model`
and `small-docs` the lines cut from the files that stay. It runs after the desktop shell is dropped,
so a snippet has to match with the shell and without it. A new way to sign in, or a new page under
`_dev/`, goes on these lists.

The API loses nothing but its default: the auth plugins share tables and migrations, so the methods
are turned off in `.env.example` rather than removed. The admin screen stays too, as the one worked
list and the reason `packages/table` is used.

## Languages

`--languages` takes `en`, `fr` and `ar`. English always stays: it is the fallback, and the catalogs'
types come from its files. `languages.constants.ts` lists the folders to delete and the files that
name each language.

The list is short because the rest of the template names no language. Specs loop over
`SUPPORTED_LOCALES` (`SHOWCASE_LOCALES` in the showcase) and read the expected copy from the
catalogs, docs say "every locale", and the apps hide their language switcher when only one is left.
Keep it that way in new code. A spec that must name a language, like the two for Arabic's plural
forms, needs a cut in `LANGUAGE_EDITS`.

The theme keeps its Arabic font: a browser downloads it only for a page with Arabic text, which the
people using an English app may still write.

## Keeping it in step with the template

The transforms name exact files, keys and snippets, and fail with "The template changed" when one is
missing instead of silently skipping it. `scaffold.transform.spec.ts` runs them against this
checkout, so a template change that breaks a transform fails `pnpm test` in the same commit. Turbo
never caches this package's tests (`turbo.json` here), since a change anywhere in the checkout can
break them.

The spec only reads the files. `.github/workflows/new-project.yml` goes further: it creates a project
from the checkout with every default taken, one with `--apps api,web --languages en --no-desktop`, and one with
`--small`, which cuts the most out of files it keeps. It installs each and runs its `pnpm check`. Other choices are
left to the spec, to keep CI short; add one to the matrix when a transform starts editing its code.

The prompt, spinner and task-line components are copies of the ones in `tooling/cli`: this package is published on its own
and cannot depend on a private workspace. A shared, published UI package is the upgrade path if they
grow.

## Releasing

The template and this package share one version: the scaffolder fetches the template at
`v<its own version>`, so every template change needs a new npm version too, even when this package
did not change.

[release-please](https://github.com/googleapis/release-please) does the bookkeeping from the commit
subjects. On every push to `master`, `.github/workflows/release.yml` keeps a `chore: release x.y.z`
pull request open with the next version (in the root and this `package.json`) and the
`CHANGELOG.md` entry; while the version is below 1.0, `feat` and a breaking change bump the minor
version and `fix`, `perf`, `refactor` and `revert` the patch. Only those types open a release:
`release-please-config.json` marks `docs`, `test`, `build`, `ci`, `style` and `chore` as hidden
changelog sections, and release-please skips a release whose notes would be empty. It also skips
commits that only touch `apps/docs` (`exclude-paths`), since the scaffolder removes that app: the
site still deploys from `master`, but its changes move neither the version nor the changelog.
Merging that pull request tags the commit `vx.y.z`, which is what the scaffolder downloads, creates
the GitHub Release with the same notes, and publishes this package through npm trusted publishing
with provenance, with no npm token in the repository. The install, checks and `pnpm pack` run in
one job and hand the tarball to the publish job, the only one allowed to mint the OIDC token, so no
dependency's install script ever runs next to it.

Squash merges make the pull request title the commit release-please reads, which is why
`pr-title.yml` checks it. Pull requests opened with the workflow's token do not start other
workflows, so CI does not run on the release pull request itself; it holds only the version and
changelog.

Changes land on `dev` and reach `master`, the default branch, only when promoted, so `master` holds
what is released or about to be. The steps (squash into `dev`, promote and back-merge with a merge
commit, hotfixes) are in `.agents/skills/git-workflow/SKILL.md`, the one place agents and people
both read them. The GitHub settings that go with it:

- `master` is the default branch, so "Use this template" and a plain `git clone` give released code.
  Pull requests have to name `dev` as their base, and `dependabot.yml` does so with `target-branch`.
  Dependabot's security updates ignore that and target `master`, where they are merged by hand.
- Squash merging and merge commits are allowed, rebase merging is not; squash commits take the pull
  request title.
- Rulesets on `dev` and `master` require a pull request and block force pushes and deletion, and
  `dev` requires every CI check by name, `test:integration`, `docker:api` and `new project`
  included, since Dependabot's auto-merge waits only for required checks. `master` cannot require them, since the
  release pull request never runs CI.
- Actions may create pull requests (Settings › Actions › General), which release-please needs.
- Auto-merge is allowed. `dependabot-auto-merge.yml` turns it on for Dependabot's npm patch and
  minor pull requests, so they merge into `dev` once CI passes; majors and GitHub Actions updates
  wait for a review, and promotion is still the gate before a release.

Trusted publishing is set up on npmjs.com, in the package's settings: the publisher is GitHub Actions,
with the repository `HadiHz88/stack88` and the workflow `release.yml`. Two things to know when adding
it again, after renaming the workflow for example:

- A new publisher allows only `npm stage publish`. Tick `npm publish` too, since that is what
  `release.yml` runs.
- It expires unless a publish through it succeeds within two days, and a publish by hand does not
  count. Add it when a release is about to go out.

A trusted publisher can only be added to a package that already exists, so a package under a new name
needs its first version published by hand: from the release tag, run `pnpm pack`, then
`npm publish <tarball>`.

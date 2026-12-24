---
name: git-workflow
description: Branches, pull requests and releases in the stack88 template repo — topic branches squash into dev, dev promotes into master, master is the release. Use when branching, opening or merging a pull request, promoting dev, cutting a release, or shipping a hotfix.
---

# Git workflow

Two long-lived branches, and every change reaches them through a pull request:

- **`dev`** — the integration line. Topic branches, Dependabot's version updates and outside
  contributions all land here. Dependabot's npm patch and minor pull requests merge themselves once
  CI passes; review its majors and GitHub Actions updates, and merge those by hand.
- **`master`** — the release line and the default branch, so a clone or a copy of the template gets
  released code. Only three things merge into it: a promotion from `dev`, the release pull request
  release-please opens, and a hotfix, which includes Dependabot's security updates.

GitHub and `gh` suggest `master` as the base of every new pull request: always pass `--base`.

Two merge styles, chosen by what the commits on `master` must say:

- **Squash** for anything that is one change: topic branches, Dependabot, the release pull request,
  hotfixes. The pull request title becomes the commit, and release-please builds the changelog from
  those commits.
- **Merge commit** for moving history between the two long-lived branches: promotion and back-merge.
  These carry many changes, and a squash would collapse them into one changelog line and make `dev`
  and `master` diverge.

Commit subjects follow `AGENTS.md` › Commits. `feat`, `fix`, `perf`, `refactor` and `revert`
titles are release notes, and any one of them is enough to open a release: write them for someone
deciding whether to upgrade. `docs`, `test`, `build`, `ci`, `style` and `chore` are hidden in
`release-please-config.json`, so they never reach the changelog and a promotion holding only those
opens no release. Neither does a commit whose files all sit under `apps/docs` (`exclude-paths`),
whatever its type: the scaffolder removes that app, so docs-site work is not a template release.
The site still deploys from `master` on every promotion.

Dependabot titles its pull requests `chore(deps): …`, so bumps ship with the next `feat` or `fix`
release. A security bump that must go out on its own gets a hand-written title before the squash:
`gh pr edit <n> --title "fix(deps): bump <package> to <version>"`.

## A change

1. Branch from an up-to-date `dev`: `git switch dev && git pull && git switch -c <type>/<slug>`,
   where `<type>` is the conventional type (`feat/table-filters`, `fix/session-refresh`).
2. Commit as you go. These commits never reach `master` on their own, since the squash replaces
   them.
3. Run `pnpm check` (and `pnpm test:gate` after touching `tooling/cli` or a convention its templates
   follow) until it passes.
4. Push and open the pull request against `dev`:
   `gh pr create --base dev --title "<type>(<scope>): <summary>"`. `pr-title.yml` fails a title
   that is not a conventional commit. Use `!` after the type for a breaking change.
5. Merge once CI is green: `gh pr merge --squash --delete-branch`.

Done when the squash commit is on `dev` and the topic branch is deleted.

## A release

1. Promote: `gh pr create --base master --head dev --title "chore: promote dev to master"`, then
   `gh pr merge --merge` once CI is green.
2. release-please opens or updates `chore(master): release x.y.z` within a minute. Check the version
   (below 1.0, `feat` and `!` bump the minor, `fix`, `perf`, `refactor` and `revert` the patch) and
   the `CHANGELOG.md` entry. If no pull request appears, nothing since the last release changes the
   template. CI does not run on this pull request: the workflow token that opened it starts no other
   workflow.
3. Merge it with `gh pr merge --squash`. `release.yml` tags `vx.y.z`, creates the GitHub Release and
   publishes `@stack88/create` to npm. Check the Release workflow run finished green.
4. Back-merge, so `dev` carries the new version and changelog:
   `gh pr create --base dev --head master --title "chore: sync master into dev"`, then
   `gh pr merge --merge`.

Done when the tag exists, the npm version matches it, and `dev` contains the release commit.

## A hotfix

For a fix that cannot wait for the next promotion: branch `fix/<slug>` from `master`, open the pull
request with `--base master`, squash it, then run steps 2–4 of a release.

Dependabot opens its security updates against `master`, whatever `dependabot.yml` says, and they
never merge themselves. Treat each as a hotfix: wait for CI, which `master` does not require, then
squash it by hand and back-merge.

## Gotchas

- The scaffolder downloads the template at the tag `v<its version>`, so a release is also the
  template people get. Anything merged into `master` ships at the next release pull request.
- Keep `master` and `dev` moving only through pull requests: a force push to either rewrites history
  release-please and every open branch depend on.

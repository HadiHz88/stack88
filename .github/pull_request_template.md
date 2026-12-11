<!--
Title: a conventional commit, like `fix(api): reject an expired reset token`. The squash merge makes
it the commit on `dev`, and `feat`, `fix`, `perf`, `refactor` and `revert` titles become the release
notes, unless the change only touches `apps/docs`.
-->

## What and why

Closes #

## Checklist

- [ ] Targets `dev`, one change
- [ ] `pnpm check` passes, and `pnpm test:gate` if `tooling/cli` or a convention its generators
      follow changed
- [ ] Tests beside the code, and the README the change affects, are updated

# Contributing

Thanks for looking at monostack-kit. This file covers the flow — how a change gets from an idea to a
merged pull request. It deliberately does not repeat two files you should read first:

- [`README.md`](README.md) — prerequisites, setup, every command and what the tooling does.
- [`AGENTS.md`](AGENTS.md) — the repository map, where each kind of code goes, the quality bar and
  the style rules. It is written for contributors and coding agents alike, and it is the file a
  reviewer will point at.

## Finding something to work on

Issues labelled `STATUS:READY` are specced and free to pick up; `good first issue` marks the ones
that need the least context. Comment on the issue before you start so nobody duplicates your work,
and a maintainer will move it to `STATUS:IN-PROGRESS`.

For anything larger than a bug fix — a new app, a new package, a new dependency — **open an issue
first**. This repo has a strong bias toward the smaller option, and it is much cheaper to disagree
about scope before the code exists than after.

## Making the change

Branch off `master` with a short kebab-case name describing the work, like `api-foundations` or
`fix-locale-fallback`. No type prefix.

Keep the change to one concern. If you find an unrelated problem on the way, note it in an issue
rather than folding it into the same branch.

Write the commits as short conventional one-line subjects — imperative, optional scope, no body
unless it genuinely carries something:

```text
feat(api): add the drizzle client module
fix(showcase): fall back to the default locale for unknown slugs
docs: document the tooling
```

**No trailers of any kind** — no `Co-Authored-By`, no generated-with footer. Split unrelated changes
into separate small commits rather than one blob.

## Before you open the PR

`pnpm check` must pass. It runs the same seven steps CI does — `format:check`, `lint`, `build`,
`typecheck`, `test`, `knip`, `depcruise` — and a failure in any of them blocks the merge:

```sh
pnpm check
```

While iterating, filter to the workspace you are touching and run the whole gate once at the end:

```sh
pnpm --filter @monostack-kit/web typecheck
```

Two things that catch people out. `pnpm build` needs `VITE_API_URL`, so copy `apps/web/.env.example`
before running the gate. And tests are **unit-only** — Vitest, no database, no network, because CI
has neither. Pure helpers, pipes, filters and i18n/content helpers are worth testing; framework
wiring is not. Do not add e2e tests or fixtures that need a live server.

If you changed `packages/schemas`, `packages/contracts`, or `packages/i18n`, rebuild them —
consumers resolve their `dist/`, and `pnpm dev` at the root watches them for you.

## Opening the PR

Title the PR like a commit subject: `feat(api): add the drizzle client module`.

Describe what changed and why, and link the issue it closes. If the change was discussed in an
issue, a sentence and the link is plenty — the diff and `AGENTS.md` carry the rest.

Then label it. Every PR takes **one label per axis**, at minimum an `AREA:` and a `TYPE:`:

| Axis          | What it answers            | Examples                                    |
| ------------- | -------------------------- | ------------------------------------------- |
| `AREA:`       | which part of the monorepo | `AREA:BACKEND`, `AREA:WEB`, `AREA:PACKAGES` |
| `TYPE:`       | what kind of change        | `TYPE:FEAT`, `TYPE:FIX`, `TYPE:REFACTOR`    |
| `STATUS:`     | where it is in the flow    | `STATUS:IN-PROGRESS`, `STATUS:BLOCKED`      |
| `PRIORITY:`   | how urgent                 | `PRIORITY:HIGH`, `PRIORITY:LOW`             |
| `DIFFICULTY:` | how much context it needs  | `DIFFICULTY:EASY`, `DIFFICULTY:HARD`        |

The `TYPE:` labels are the conventional-commit prefixes, so the label matches the word in your
commit subject. Maintainers set `STATUS:`, `PRIORITY:` and `DIFFICULTY:` on issues; you only need
them on a PR when they say something the diff does not.

## What review looks for

Beyond the gate passing, a reviewer is asking the questions `AGENTS.md` sets out:

- **Does it go in the right folder?** Which folder a file belongs in is decided by what makes it
  change. In `apps/api` that is the difference between `lib/<vendor>`, `core/<capability>` and
  `api/<domain>`, and `depcruise` enforces the arrows between them.
- **Is it the smaller option?** No speculative abstractions, no layer with one implementation, no
  dependency that saves five lines. When two designs are defensible, the smaller one wins and the
  bigger one gets a sentence in the relevant README's "Intentional limitations".
- **Are the comments carrying their weight?** The default is none. Write one only when it says what
  the code cannot — a non-obvious constraint, an ordering requirement, a library quirk. Why, never
  what. Roughly twenty comments across the whole repo is the expected order of magnitude.
- **Did anything generated get hand-edited?** `apps/web/src/routeTree.gen.ts` and anything under
  `src/.generated/` are regenerated, never edited.

## Reporting a bug

Open an issue with the app it affects, what you expected, what happened, and the smallest repro you
can manage. Include your Node and pnpm versions if the problem looks environmental — the repo pins
Node 24 and pnpm 12, and mismatches there account for a fair share of surprises.

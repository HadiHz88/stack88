---
title: 'The quality gate'
description: 'pnpm check runs seven steps, CI runs the same seven, and nothing is committed until they pass.'
section: 'Conventions'
order: 1
lesson: gate
---

```sh
pnpm check
```

One command decides when a change is ready. It runs seven steps across every workspace, and CI runs
the same seven as parallel jobs on every pull request and every push to `dev` or `master`.

## The seven steps

| Step           | What it checks                                                               |
| -------------- | ---------------------------------------------------------------------------- |
| `format:check` | Prettier formatting, including import order and Tailwind class order         |
| `lint`         | oxlint with type information, plus the repository's own rules for file roles |
| `build`        | every package and app, in dependency order                                   |
| `typecheck`    | strict TypeScript; `astro check` in the Astro apps                           |
| `test`         | Vitest across every workspace, with no database, Docker or network           |
| `knip`         | no unused files, exports or dependencies                                     |
| `depcruise`    | the import boundaries between apps, packages and layers                      |

Warnings fail lint. A file in the wrong folder, an import across a boundary, or an export nobody
uses each fails the gate with the rule it broke.

## While you work

Running the whole gate on every change is slow. Filter to the workspace you are in, then run
`pnpm check` once before committing:

```sh
pnpm --filter @my-app/web typecheck
pnpm --filter @my-app/api test
```

`pnpm build`, and so `pnpm check`, needs `VITE_API_URL` for the web app: the `apps/web/.env` written
during setup provides it.

## Tests without services

Everything `pnpm test` runs works without Docker or a network. The API has two kinds of test, the
ones NestJS describes. Unit tests build one provider through `Test.createTestingModule` with its
dependencies replaced. End-to-end tests, `*.e2e.spec.ts` beside the domain they cover, boot the real
app in process against PGlite, an in-memory Postgres, run the real migrations, and exercise auth,
health probes, versioning, storage, mail and the OpenAPI document without opening a socket. CI
runners need nothing beyond `pnpm install`.

## Tests against the real services

Some things only real services can answer: whether the migrations apply to Postgres, whether
sessions land in Redis, whether the bucket accepts a presigned upload and refuses one whose headers
break the signature, and whether its CORS rules let the web app in. `pnpm test:integration` boots
the API against the Postgres, Redis and RustFS that `pnpm services:up` starts and checks exactly
that. It stays out of `pnpm check` and runs as its own CI job.

```sh
pnpm services:up
pnpm test:integration
pnpm services:down
```

## A test in a real browser

Some mistakes only show when the finished web app talks to the finished API: a session cookie the
browser refuses, a cross-origin rule that leaves the web app out, or a Content-Security-Policy that
blocks an upload. `pnpm test:browser` opens the production image of the web app in Chromium, signs up
a new user, refreshes the page and uploads a photo.

```sh
pnpm --filter @my-app/web exec playwright install --only-shell chromium   # once
pnpm browser:up
pnpm test:browser
pnpm browser:down
```

`pnpm browser:up` builds both images and starts them beside a database and storage of their own, on
other ports than `pnpm dev` and `pnpm services:up` use, so your development data is never touched.
The first build takes a few minutes.

The test stays out of `pnpm check` and runs as its own CI job. It follows one user on purpose: a small
test that always passes when the app works is worth more than many that sometimes fail. Test the rest of
a feature with Vitest, beside its code. A project created without the API or without the web app does not
have this test.

## The generator gate

`pnpm test:gate` is the eighth CI job. It generates code with `kit` into a copy of the repository
and runs the checks on the result, so a template never drifts from the rules it is meant to follow.
It takes about a minute, which is why it stays out of `pnpm check`. See
[Code generators](/docs/generators/).

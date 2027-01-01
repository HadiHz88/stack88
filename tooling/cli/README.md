# @stack88/cli

The `kit` command: generators that write code the way this repository expects it, so the result
passes `pnpm check` without hand edits. It ships inside every project made from the template, and
its templates belong to that project — change them when your conventions change.

## Usage

Run it from anywhere in the repo through the root script, which rebuilds the CLI first (under a
second) so it never runs stale code:

```sh
pnpm kit --help
pnpm kit generate api-domain blog-posts            # asks whatever it was not told
pnpm kit generate api-domain blog-posts --table -y # never prompts
pnpm kit generate api-domain bookmarks --owned -y  # records that belong to a user
pnpm kit generate api-domain news --entity story --dry-run
pnpm kit generate web-feature bookmarks            # its pages in apps/web
```

Every prompt has a flag. With `-y`, or when stdin is not a terminal (CI, scripts, coding agents),
it never prompts and takes the defaults. `--dry-run` lists the files it would create or update and
writes nothing.

## `generate api-domain <name>`

`<name>` is the plural, kebab-case domain (`blog-posts`). The entity defaults to its singular
(`blog-post`); naive singularization gets most English words right, and `--entity` covers the rest.

| Writes                                                                         | With `--table` also                                                             |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| `packages/schemas/src/<entity>.{constants,schema,types}.ts` + schema spec      | `apps/api/src/database/schema/<name>.ts`                                        |
| `packages/contracts/src/<name>.contract.ts` (paged `GET /v1/<name>`)           | `<name>.types.ts` (row type), `<name>.mapper.ts` (row → response) + mapper spec |
| `apps/api/src/api/<name>/<name>.{module,controller,service}.ts` + service spec | a service that pages, sorts and searches the table, no service spec             |

`--owned` is a table whose rows belong to the signed-in user. It adds a `user_id` column, the
endpoints to read one, create, change and delete, and `<name>.e2e.spec.ts`, which proves that one
user cannot reach another's records. That spec reads the table from the migrations, so it fails until
`db:generate` has run.

It updates `packages/schemas/src/index.ts`, `packages/contracts/src/index.ts`,
`apps/api/src/app.module.ts`, and with `--table` `apps/api/src/database/schema/index.ts`. It refuses
to overwrite a file that exists or to register a module twice. Migrations stay a manual step:
`pnpm --filter @stack88/api db:generate`, printed with the other next steps.

## `generate web-feature <name>`

The pages for a domain made with `api-domain <name> --owned`. Run it before replacing the generated
`name` field, and with the same `--entity` if you passed one.

| Writes                                            | What it holds                                               |
| ------------------------------------------------- | ----------------------------------------------------------- |
| `apps/web/src/routes/_app/<name>/index.tsx`       | the list, with search, sorting and pages kept in the URL    |
| `apps/web/src/routes/_app/<name>/new.tsx`         | the form that creates a record                              |
| `apps/web/src/routes/_app/<name>/$<entity>Id.tsx` | one record: the same form to change it, and a delete button |
| `apps/web/src/features/<name>/`                   | API calls, queries, hooks, components and two specs         |
| `packages/i18n/locales/<locale>/<name>.json`      | the copy, in every language the project has                 |

It updates `apps/web/src/lib/i18n/i18n.constants.ts` to load the copy, and `HeaderNav.tsx` with a
link to the list.

The copy is complete in English, French and Arabic but for one word: French and Arabic get the title
in English, because the command's name is all there is to go on. Their other strings avoid the noun,
whose gender and plural the generator cannot know. Any other language starts from the English text.
To ship copy for one, add it to `TRANSLATED_COPY` in `templates/copy.template.ts`.

It stops when the contract has no create and update endpoints. Pages for the other kinds of domain
are not generated: a list nobody can add to is seldom the page a product needs.

## How it is built

- `src/generators/<name>/` — one folder per generator. `templates/*.template.ts` are plain functions
  returning source text; `*.files.ts` maps them to paths; `*.generator.ts` plans the whole change
  (files to create, edits to existing ones) before anything touches the disk.
- `src/files/` — the plan (`FilePlan`), conflict checks, Prettier formatting with the repo's own
  config, and edits to existing files through the TypeScript compiler API (no text markers).
- `src/ui/` — Ink components. Prompts render one at a time; static output goes through
  `renderToString` so it stays in the scrollback.
- `src/commands/` — one file per command, wiring prompts, the plan and the output together.

Ink 8 needs React 19.3, so this package runs a newer React than the apps (19.2). Ink renders its
own tree and never meets theirs, so the two can move independently; keep `ink` and `react` in step
here and in `tooling/create`.

## Tests

- `pnpm --filter @stack88/cli test` — unit tests and snapshots of every generated file. Turbo never
  caches them (`turbo.json` here): generators read the whole workspace, beyond this package's inputs.
  Update snapshots with `vitest run -u` when a template changes on purpose.
- `pnpm test:gate` — copies the working tree to a temp directory, installs offline from the local
  pnpm store, generates a table-backed, a plain and an owned domain and the pages of the last one,
  writes their migration, then runs build, typecheck, lint, tests, depcruise and knip on the
  workspaces they touch, plus Prettier on the generated files. It takes a minute or two, so it runs as its own CI job instead of inside `pnpm check`.

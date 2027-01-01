---
title: 'Code generators'
description: 'kit writes new API domains and their web pages the way the repository expects, and its output passes every check.'
section: 'CLI'
order: 1
lesson: generators
---

`kit` is a command-line tool that ships inside every project. Its generators write code that
follows the repository's conventions, so the result passes `pnpm check` with no hand edits. The
templates belong to your project: when your conventions change, change them too.

## Generate an API domain

```sh
pnpm kit generate api-domain blog-posts
```

Without flags, kit asks for whatever it was not told:

| It asks                                | Default | Flag               | With `-y` |
| -------------------------------------- | ------- | ------------------ | --------- |
| Domain name, plural and kebab-case     | none    | the name, as above | required  |
| Add a database table?                  | no      | `--table`          | no        |
| Does each record belong to a user?     | no      | `--owned`          | no        |
| Write these files? It lists them first | yes     | `-y`               | yes       |

It asks about the owner only when there is a table, and `--owned` adds the table by itself.

It never asks for the entity, the singular used for the schema and its types. That defaults to the
name without its plural ending, `blog-post`; pass `--entity` when the singular is irregular.

| It writes                                                 | With `--table`, also                              |
| --------------------------------------------------------- | ------------------------------------------------- |
| a schema, its constants and types, and a schema test      | a Drizzle table in the API's database             |
| a contract for a paged `GET /v1/blog-posts`               | the row type and a mapper, `blog-posts.mapper.ts` |
| a Nest module, controller and service, and a service test | a service that reads one page of the table        |

It also registers the new schema, contract and module where they need to be imported. It refuses to
overwrite a file that exists or to register a module twice.

## Records that belong to a user

Most apps keep records for one person: their bookmarks, their invoices. `--owned` writes that whole
API:

```sh
pnpm kit generate api-domain bookmarks --owned
```

| Endpoint                   | What it does                               |
| -------------------------- | ------------------------------------------ |
| `GET /v1/bookmarks`        | one page of the signed-in user's bookmarks |
| `GET /v1/bookmarks/:id`    | one of them                                |
| `POST /v1/bookmarks`       | adds one                                   |
| `PATCH /v1/bookmarks/:id`  | changes one                                |
| `DELETE /v1/bookmarks/:id` | deletes one                                |

The table gets a `user_id` column, and deleting a user deletes their records. Every query filters on
that column. Asking for someone else's record answers `404`, as if it did not exist, so the answer
does not reveal that it does.

kit also writes `bookmarks.e2e.spec.ts`. It signs up two users and checks that one cannot see, change
or delete what belongs to the other. Keep that test as the feature grows: a query that forgets the
owner looks fine until a second person signs up.

Without the flag, the list shows every record to every signed-in user, which suits shared data such
as categories.

## The web pages

An owned domain has everything a page needs, so kit can write the pages too:

```sh
pnpm kit generate web-feature bookmarks
```

| Page                     | What it does                                                        |
| ------------------------ | ------------------------------------------------------------------- |
| `/bookmarks`             | lists them, with search, sorting and pages kept in the URL          |
| `/bookmarks/new`         | the form that adds one                                              |
| `/bookmarks/$bookmarkId` | one bookmark: the same form to change it, and a button to delete it |

They come with what you would otherwise write by hand around them: loading, empty and error states,
a not-found page for an unknown id, a confirmation before deleting, a toast after each change, a link
in the header and tests for the list and the form.

The feature follows the layout in [Feature anatomy](/docs/feature-anatomy/):

```text
apps/web/src/features/bookmarks/
  api/          one function per endpoint
  queries/      the query options for the list and for one bookmark
  model/        the query keys and the sort the URL may ask for
  hooks/        the list, its columns, the form, the deletion
  components/   the table, the form, the delete button, the breadcrumbs
```

Start `pnpm dev`, or run the web build kit prints, before you lint or typecheck: the router's types
come from `routeTree.gen.ts`, which both rewrite.

### Translate the title

kit writes the copy in every language your project has. It has only the command's name for the title,
so outside English the title needs you:

```json title="packages/i18n/locales/fr/bookmarks.json"
"title": "Favoris",
```

The other French and Arabic strings are finished, and worded without the noun. Put it in where it
reads better. A language kit does not know starts from the English text.

### Add your own fields

Run `web-feature` right after `api-domain`, while the record still has only a `name`. Then, for each
field of your own:

1. Add it to the schema, the table and the mapper.
2. Register an input for it in `components/BookmarkForm.tsx`, with its default value in
   `hooks/useBookmarkForm.ts`.
3. Add a column in `hooks/useBookmarkColumns.tsx` if the list should show it.

## Migrations

Migrations stay a manual step, printed with the other next steps:

```sh
pnpm --filter @my-app/api db:generate
```

## A real run

This is `invoices`, with a table, in a project called `my-app`:

```text title="pnpm kit generate api-domain"
◆ kit generate api-domain
? Domain name, plural and kebab-case (e.g. blog-posts): invoices
? Add a database table? Yes
? Does each record belong to a user? No
✔ Planning invoices 9.3s

Files:
  create packages/schemas/src/invoice.constants.ts
  create packages/schemas/src/invoice.schema.ts
  create packages/schemas/src/invoice.schema.spec.ts
  create packages/schemas/src/invoice.types.ts
  create packages/contracts/src/invoices.contract.ts
  create apps/api/src/api/invoices/invoices.module.ts
  create apps/api/src/api/invoices/invoices.controller.ts
  create apps/api/src/api/invoices/invoices.service.ts
  create apps/api/src/api/invoices/invoices.types.ts
  create apps/api/src/api/invoices/invoices.mapper.ts
  create apps/api/src/api/invoices/invoices.mapper.spec.ts
  create apps/api/src/database/schema/invoices.ts
  update packages/schemas/src/index.ts
  update packages/contracts/src/index.ts
  update apps/api/src/database/schema/index.ts
  update apps/api/src/app.module.ts
? Write these files? Yes
✔ Writing 16 files 0.1s

Done. Next:
  pnpm --filter @my-app/schemas --filter @my-app/contracts build
  pnpm --filter @my-app/api db:generate
  pnpm check
```

That is 12 new files and 4 edited ones. Without the table it is 9 and 3: the row type, the mapper,
the table and its line in the database index are left out.

Every domain starts with the same shape, an `id`, a `name` and two dates. Replace `name` with the
fields you need:

```ts title="packages/schemas/src/invoice.schema.ts"
export const invoiceSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(INVOICE_NAME_MIN_LENGTH).max(INVOICE_NAME_MAX_LENGTH),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});
```

The controller takes its route from the contract and hands the query to the service:

```ts title="apps/api/src/api/invoices/invoices.controller.ts"
@Controller()
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'No session cookie, or it has expired.' })
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Endpoint(invoicesContract.list, {
    summary: 'List invoices',
    response: 'One page of invoices.',
  })
  list(@Query({ schema: invoicesContract.list.query }) query: InvoiceListQuery) {
    return this.invoicesService.list(query);
  }
}
```

The service already pages, sorts and searches the table. The [tutorial](/docs/tutorial/first-steps/)
takes a domain like this one to a finished feature.

## Without prompts

Every prompt has a flag. With `-y`, or when there is no terminal, as in CI, scripts and coding
agents, kit never prompts and takes the defaults:

```sh
pnpm kit generate api-domain blog-posts --table -y
pnpm kit generate api-domain bookmarks --owned -y
pnpm kit generate api-domain news --entity story --dry-run
pnpm kit generate web-feature bookmarks -y
```

`--dry-run` lists the files kit would create or change and writes nothing.

## How the output stays correct

The templates are plain functions that return source text, formatted with the project's own
Prettier configuration. Edits to existing files go through the TypeScript compiler rather than
text markers.

`pnpm test:gate` proves the output: it copies the repository to a temporary directory, generates a
table-backed domain, a plain one, and an owned one with its pages, then builds, typechecks, lints and
tests the result. It runs as its own CI job. Run it after changing a template, or a convention a template follows. See the
[kit README](https://github.com/HadiHz88/stack88/blob/master/tooling/cli/README.md) for how the
generators are built.

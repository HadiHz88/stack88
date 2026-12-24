---
title: 'Anatomy of a feature'
description: 'A finished feature, read from the schema to the screen: posts filed under categories, and the decisions behind them.'
section: 'Fundamentals'
order: 4
lesson: feature-anatomy
---

The [tutorial](/docs/tutorial/first-steps/) builds a feature one file at a time. This page reads a
finished one, with the parts a first feature does not need: two domains that share a relation,
drafts only their author may see, a list whose filters live in the URL, and errors that land on the
right field.

The feature is posts filed under categories. It is part of the template, and a new project gets it
when you say yes to the posts example, or pass `--example`, while [creating a
project](/docs/create-project/).

## The files

Read them from the top. Both apps import from the packages, and never from each other.

```tree
packages/
  schemas/src/
    post.schema.ts           what a post is, and what a client may send
    category.schema.ts
  contracts/src/
    posts.contract.ts        seven endpoints
    categories.contract.ts
  i18n/locales/
    <locale>/posts.json      the copy, in three languages
apps/api/src/
  database/
    schema/
      posts.ts               `posts`, `post_categories` and the relation
      categories.ts
    constraints.utils.ts     which constraint a failed write broke
  api/
    posts/                   controller, services, mapper, filter, access rules, job
      covers/                the cover image: signed uploads, serving, clean-up
    categories/
apps/web/src/
  features/
    posts/                   list, reader, editor
    categories/              the admin table
  routes/_app/posts/         five thin pages
```

## Two domains, one relation

Posts need categories, and a domain never imports a sibling. So the two meet one layer down, in
`database/schema`, which both may read:

```ts title="apps/api/src/database/schema/posts.ts"
categories: r.many.categories({
  from: r.posts.id.through(r.postCategories.postId),
  to: r.categories.id.through(r.postCategories.categoryId),
}),
```

The posts service loads a post with its categories through that relation and never calls the
categories service. The web app follows the same rule: the editor needs the list of categories, so
`features/posts` calls the shared contract itself instead of importing `features/categories`.

## The list lives in the URL

Page, sort, search and filters are search parameters, so a filtered list can be linked, reloaded
and stepped through with the back button. The route validates them and passes them down:

```tsx title="apps/web/src/routes/_app/posts/index.tsx"
export const Route = createFileRoute('/_app/posts/')({
  validateSearch: postsSearchSchema,
  loaderDeps: ({ search }) => search,
```

A hand-edited URL is forgiven: a value that does not parse is dropped. The API is strict, and
answers `400` to a sort key it does not know.

On the API side, one private method pages both the public list and the author's own. Each caller
gives it a scope, and the pagination helpers do the rest:

```ts title="apps/api/src/api/posts/posts-list.service.ts"
listPublished(query: PostListQuery): Promise<PostPage> {
  return this.page(query, (table) => eq(table.status, POST_PUBLISHED));
}
```

The category filter uses `exists` rather than a join. A join repeats a post once per matching row,
which throws off both the page and the total.

## One transaction per write

A post and its categories are saved together or not at all. `write` opens the transaction and hands
it over as `tx`:

```ts title="apps/api/src/api/posts/posts.service.ts"
const id = await this.write(async (tx) => {
  const [created] = await tx
    .insert(posts)
    .values({
      ...toPostColumns(fields, fields.status),
      ...coverColumns,
      authorId,
      slug: toSlug(fields.title),
    })
    .returning({ id: posts.id });

  if (created === undefined) {
    throw new Error('Insert into posts returned no row.');
  }

  await this.linkCategories(tx, created.id, categoryIds);
  return created.id;
});
```

If a category was deleted a moment ago, linking it fails and the post is rolled back with it.

## The database decides

Nothing checks first whether a title is free, since another request could take it between the check
and the write. The write runs, and the constraint it breaks becomes an error the client can act on:

```ts title="apps/api/src/api/posts/posts.utils.ts"
if (constraint === POST_SLUG_CONSTRAINT) {
  return new ConflictException(undefined, { errorCode: ERROR_CODES.NAME_TAKEN, cause: error });
}
```

The web form branches on that code and puts the API's message, already in the reader's language,
on the title field:

```ts title="apps/web/src/features/posts/hooks/usePostForm.ts"
onError: (failure) => {
  if (isTitleTaken(failure)) {
    form.setError('title', { message: failure.message }, { shouldFocus: true });
  }
},
```

## Who may see what

| Post      | Its author   | An admin     | Anyone else |
| --------- | ------------ | ------------ | ----------- |
| Draft     | reads, edits | `404`        | `404`       |
| Published | reads, edits | reads, edits | reads       |

Someone else's draft answers `404`, not `403`: a `403` would confirm that it exists. Editing a
published post that is not yours is a `403`, since anyone can already read it.

The web app has its own `canEditPost`, which only hides buttons. The API checks every write again.

## Published on time

A draft can carry a `publishAt`. Nest's scheduler runs a method every minute that publishes the ones
whose time has come:

```ts title="apps/api/src/api/posts/posts.job.ts"
@Cron(CronExpression.EVERY_MINUTE, { name: PUBLISH_DUE_POSTS_JOB, waitForCompletion: true })
async publishDue(): Promise<void> {
  const published = await this.db
    .update(posts)
    .set({ status: POST_PUBLISHED, publishAt: null })
    .where(and(eq(posts.status, POST_DRAFT), lte(posts.publishAt, new Date())))
    .returning({ id: posts.id });
```

Every instance of the API runs it at the same second. That is safe because it is one statement: a
post another instance has just published no longer matches. The job looks for whatever is due now, so
posts that came due while the API was down go out on the next run.

A scheduled post is a draft with a date rather than a third status, so everything above about who
may see a draft already holds for it. The editor shows three choices, Draft, Schedule for
later and Published, and `toPostInput` turns the middle one into a draft with a `publishAt`.

## A cover image

The file never passes through the API's JSON routes. The browser asks for a signed upload, sends the
file straight to the bucket, and saves the post with the key it was given:

```ts title="packages/schemas/src/post.schema.ts"
export const postCoverInputSchema = z.object({
  key: imageKeySchema,
  alt: z.string().trim().max(POST_COVER_ALT_MAX_LENGTH),
});
```

Profile images work the same way, and neither domain may import the other. What they share, signing,
checking and serving a file and sweeping the unused ones, sits one layer down in `core/storage` as
`ImageUploadsService`, which knows nothing about posts or users.

A post that is still being written has no id, so the key belongs to whoever uploaded the file. The
API refuses a new key from someone else's folder, but always takes the one the post already has:

```ts title="apps/api/src/api/posts/covers/post-covers.service.ts"
if (cover.key === currentKey) {
  return { coverAlt: cover.alt };
}

await this.checkUpload(cover.key, editorId);
```

Without that first check, an admin who fixes a typo in someone's post would be refused for a cover
its author uploaded.

A replaced file is deleted only once the database has the change, and a delete that fails is logged
rather than failing the request. A nightly job deletes what is left, such as an upload whose post was
never saved.

A draft's cover opens for anyone who has its URL, since an `<img>` cannot send the desktop app's
token. The file name is random and only the author is given it. If your drafts hold images that must
stay private, serve them another way.

`alt` is required but may be empty, which says the image is decorative.

## Links that keep working

A post's slug is made from its title once, when it is created. Editing the title leaves the slug
alone, so old links still open. `toSlug` keeps letters of every script, so an Arabic title gives an
Arabic slug.

The pages sit behind a segment, `/posts/view/<slug>` and `/posts/edit/<slug>`. Without it, a post
titled "New" would be hidden by `/posts/new`.

Each page shows where it sits: the editor's breadcrumbs read Home, Posts, the post's title, Edit
post, and the categories page sits under Posts too.

## What the tests cover

| Test                   | Proves                                                                      |
| ---------------------- | --------------------------------------------------------------------------- |
| `post.schema.spec`     | limits, defaults, and that an update never resets a field you left out      |
| `posts.service.spec`   | a refused edit or delete never reaches the database                         |
| `posts.e2e.spec`       | the endpoints over real migrations: drafts, filters, conflicts, permissions |
| `post-covers.e2e.spec` | whose upload a post may use, and which files are deleted when               |
| `PostForm.spec`        | the form a person fills in, including a taken title                         |
| `PostCoverField.spec`  | choosing, replacing and removing a cover, and a file that is refused        |

[Tests and the gate](/docs/tutorial/tests-and-the-gate/) explains the tiers.

## What it leaves out

Comments and rich text are missing on purpose: each would add code without showing a new
convention. Both the filter above the list and the editor search categories on the API, so neither
stops at the first page.

To build your own, start with [Code generators](/docs/generators/), and keep the
[API README](https://github.com/HadiHz88/stack88/blob/master/apps/api/README.md) and the
[web README](https://github.com/HadiHz88/stack88/blob/master/apps/web/README.md) open for the
details of each side.

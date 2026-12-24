---
title: 'Queries and transactions'
description: 'Read and write with Drizzle in a service: one page at a time, all or nothing, with the database enforcing the rules.'
section: 'Database'
order: 2
---

Only services talk to the database. They receive it from Nest and write queries with Drizzle, with
no layer in between:

```ts
@Injectable()
export class ProjectsService {
  constructor(@InjectDrizzle() private readonly db: DrizzleDb) {}
```

[Controllers and services](/docs/controllers-and-services/) explains that split.

## Read

For rows of one table, use `select`. For a row with what belongs to it, use `query`, which follows
the relations and returns nested objects:

```ts
const [project] = await this.db.select().from(projects).where(eq(projects.id, id));

const post = await this.db.query.posts.findFirst({
  where: { slug },
  with: { author: true, categories: true },
});
```

Relations are declared beside the table and joined in `database/relations.ts`.

Three habits prevent most problems:

- **Put the owner in the query.** `and(eq(projects.id, id), eq(projects.ownerId, userId))` cannot
  return someone else's row. Fetching first and comparing afterwards depends on nobody forgetting
  the comparison.
- **Do not query in a loop.** Ask for all the rows at once with `inArray`, or with a relation.
- **Do not return the row.** Pass it to a [mapper](/docs/controllers-and-services/#a-mapper-decides-what-leaves),
  which names the fields that may leave. `author: true` above loads the whole user, email included.

## One page at a time

A list endpoint never returns the whole table. The helpers in `database/pagination.utils.ts` turn
the validated query into SQL:

```ts
async list(ownerId: string, query: ProjectListQuery): Promise<ProjectPage> {
  const where = and(eq(projects.ownerId, ownerId), containsFilter(projects.name, query.q));
  const { limit, offset } = pageWindow(query);
  const [rows, total] = await Promise.all([
    this.db
      .select()
      .from(projects)
      .where(where)
      .orderBy(
        ...orderBySort(
          query.sort,
          { name: projects.name, createdAt: projects.createdAt },
          projects.id,
        ),
      )
      .limit(limit)
      .offset(offset),
    this.db.$count(projects, where),
  ]);

  return toPage(rows.map(toProject), total, query);
}
```

`orderBySort` only accepts the columns you list, and always ends with the id, so two rows with the
same name do not swap places between pages. `containsFilter` treats a `%` someone types as a plain
character. [Data tables](/docs/data-tables/) covers the other end.

## All or nothing

When one action writes more than once, use a transaction. If any step throws, none of them happened:

```ts
await this.db.transaction(async (tx) => {
  const [project] = await tx.insert(projects).values({ ownerId, name }).returning();

  if (project === undefined) {
    throw new Error('Insert into projects returned no row.');
  }

  await tx.insert(projectMembers).values({ projectId: project.id, userId: ownerId });
});
```

- **Use `tx`, not `this.db`, inside it.** A query on `this.db` runs outside the transaction and stays
  when the rest is undone.
- **Keep other services out of it.** An upload or a request to another API cannot be undone, and
  holds the transaction open while it waits. Do it before or after.
- **Lock what you decide on.** If you read a row to choose what to write, add `.for('update')`, so
  that two requests cannot both decide from the same value.

## Let the database refuse

Checking that a name is free and then inserting it leaves a gap where another request can take it.
A unique constraint has no gap. Write, and turn the constraint that broke into an answer:

```ts
try {
  await this.db.insert(categories).values({ name, slug });
} catch (error) {
  if (violatedConstraint(error) === CATEGORY_NAME_CONSTRAINT) {
    throw new ConflictException(undefined, { errorCode: ERROR_CODES.NAME_TAKEN, cause: error });
  }
  throw error;
}
```

`violatedConstraint` is in `database/constraints.utils.ts`, and the names are constants, shared with
the table, in `constraints.constants.ts`. [Error handling](/docs/error-handling/) shows how the form
puts that answer on the right field.

## When a query is slow

A query is stopped after 10 seconds, so one mistake does not hold every connection. Before you
raise that limit, run the query with `explain analyze` and look for a scan of a large table that an
index would avoid. If the query is as good as it gets and the answer changes rarely, consider
[caching](/docs/caching/) it.

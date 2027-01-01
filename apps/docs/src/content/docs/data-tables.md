---
title: 'Data tables'
description: 'Paging, sorting, search, filters and bulk actions, run by the API and kept in the URL.'
section: 'Features'
order: 1
---

A list that outgrows one page needs the same things every time: paging, sorting, a search that
does not fire on every key, filters, selected rows, and a link that opens the same view for someone
else. `packages/table` and a few helpers in the API do all of it.

The state lives in the URL, and the API does the work:

```text
/admin?q=ada&role=admin&sort=-createdAt&page=2
```

Reloading, sharing and the back button work without extra code. The users screen at `/admin` is the
example this page follows.

## The endpoint

Three schemas describe any list. The fields it may be sorted by are a closed list:

```ts title="packages/schemas/src/managed-user.schema.ts"
export const managedUserListQuerySchema = pageQuerySchema.extend({
  sort: sortSchema(MANAGED_USER_SORT_FIELDS).default(MANAGED_USER_DEFAULT_SORT),
  role: userRoleSchema.optional(),
});

export const managedUserPageSchema = pageSchema(managedUserSchema);
```

`pageQuerySchema` adds `page`, `pageSize` (20 by default, 100 at most) and `q`. `sortSchema` accepts
each field and `-field` for descending. `pageSchema` is the answer:
`{ items, total, page, pageSize }`.

## The query

Helpers in `database/pagination.utils.ts` turn the parsed query into Drizzle:

```ts title="apps/api/src/api/users/admin/users-admin.service.ts"
const search = or(containsFilter(users.name, query.q), containsFilter(users.email, query.q));
const { limit, offset } = pageWindow(query);
const [rows, total] = await Promise.all([
  this.db
    .select()
    .from(users)
    .where(where)
    .orderBy(...orderBySort(query.sort, sortColumns, users.id))
    .limit(limit)
    .offset(offset),
  this.db.$count(users, where),
]);
```

Two mistakes are easy to make here, and the helpers rule them out:

- **Rows that jump between pages.** Sort by role and many rows tie, so Postgres may order them
  differently on each request. `orderBySort` always ends with the primary key.
- **A search for `50%` that matches everything.** `containsFilter` escapes `%` and `_`.

`pnpm kit generate api-domain <name> --table` writes the schemas, the contract and a service that
already uses these helpers. For records that belong to a user, `pnpm kit generate web-feature <name>`
writes the page with its table as well.

## The route

The route validates the search parameters and passes them down, so the feature never touches the
router:

```tsx title="apps/web/src/routes/_app/admin.tsx"
validateSearch: adminUsersSearchSchema,
loaderDeps: ({ search }) => search,
loader: ({ context, deps }) =>
  prefetchQueryQuietly(context.queryClient, adminUsersQueryOptions(deps)),
```

The schema extends the package's own with the screen's filters:

```ts title="apps/web/src/features/users/model/admin-users.schema.ts"
export const adminUsersSearchSchema = tableSearchSchema.extend({
  role: z.enum(USER_ROLES).optional().catch(undefined),
});
```

The URL is forgiving where the API is strict. A hand-edited value that makes no sense is dropped and
the page still renders; the same value sent to the API gets a `400`.

## The columns

A sortable column's id is the API's sort key, so there is no mapping to maintain:

```tsx title="apps/web/src/features/users/hooks/useAdminUserColumns.tsx"
const column = createServerColumnHelper<AdminUser>();

column.columns([
  createSelectionColumn<AdminUser>((user) => user.name),
  column.accessor('role', {
    header: t('admin.columns.role'),
    meta: { className: 'max-sm:hidden' },
    cell: ({ row }) => <UserRoleBadge role={row.original.role} />,
  }),
]);
```

`createSelectionColumn` adds the checkboxes. Its argument names each row for screen readers, as in
"Select Ada Lovelace".

## The table

`useServerTable` connects the data to the URL, and `DataTable` draws it:

```tsx
const table = useServerTable({
  data: usersQuery.data?.items ?? [],
  columns,
  rowCount: usersQuery.data?.total ?? 0,
  search,
  onSearchChange,
  getRowId: (user) => user.id,
  defaultSort: ADMIN_USERS_DEFAULT_SORT,
  enableRowSelection: (user) => user.id !== currentUserId,
});

<DataTable
  filters={<AdminRoleFilter onChange={setRoleFilter} value={roleFilter} />}
  isFetching={usersQuery.isPlaceholderData}
  selectionActions={(users) => <AdminBulkActions users={users} />}
  table={table}
/>;
```

What you get:

- The search box waits 300 ms after the last key before it changes the URL.
- A new sort, search or page size goes back to page one.
- Defaults stay out of the URL, so a plain list has a plain address.
- With `placeholderData: keepPreviousData` on the query, the old page stays on screen, dimmed, until
  the next one arrives.
- The selection clears on every change, because the rows it pointed at may be gone.
- People can hide columns. That choice, like the selection, is local and is not saved.

A bulk action sends one request for the whole selection, and the API changes the rows in one
statement.

## Limits

These are offset pages. They can jump to any page, but they slow down deep into a very large table,
and rows can shift while someone is paging. Cursor paging on the same sort columns is the way out
if you get there. Sorting and paging in the browser is not wired either: a short list that loads
whole can use the `ui` table styles directly.

The [table README](https://github.com/HadiHz88/stack88/blob/master/packages/table/README.md) covers
the remaining options.

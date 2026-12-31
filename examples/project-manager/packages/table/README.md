# @project-manager/table

Table behaviour for the web apps: [TanStack Table](https://tanstack.com/table) v9 wired for
server-side pagination, sorting and search, with the table state kept in the URL. The look comes
from `@project-manager/ui` (`tableVariants`, `TableSortButton`, `Checkbox`, `SearchInput`,
`Pagination`); this package only decides what those pieces show and what happens when they change.

## Usage

Import the stylesheet once in the app's Tailwind entry so Tailwind scans the compiled components:

```css
@import '@project-manager/ui/styles.css';
@import '@project-manager/table/styles.css';
```

Give the package its copy once, near the root, with `TableLabelsProvider` (the package holds no
product text; `apps/web` builds the labels from its `table.*` i18n keys in `AppTableLabels`).

A table then takes three steps:

1. **Search schema.** Extend `tableSearchSchema` (`page`, `pageSize`, `sort`, `q`) with the
   screen's own filters and use it as the route's `validateSearch`. Every field falls back to
   `undefined`, so a hand-edited URL never breaks the page.
2. **Columns.** Build them with `createServerColumnHelper<Row>()`. A sortable column's id is the
   field name the API sorts by; `meta.className` styles both its header and cells, and
   `meta.label` names it in the columns menu when the header is not a string.
   `createSelectionColumn<Row>((row) => row.name)` adds the checkbox column; the function names
   each row in its checkbox label ("Select Ada Lovelace").
3. **Table.** `useServerTable({ data, columns, rowCount, search, onSearchChange, getRowId })`
   returns the table, and `<DataTable table={table} />` renders the toolbar, the table and the
   pagination.

```tsx
const table = useServerTable({
  data: query.data?.items ?? [],
  columns,
  rowCount: query.data?.total ?? 0,
  search, // Route.useSearch()
  onSearchChange: (patch) => navigate({ search: (previous) => ({ ...previous, ...patch }) }),
  getRowId: (user) => user.id,
  defaultSort: '-createdAt',
});

<DataTable filters={<RoleFilter />} isFetching={query.isPlaceholderData} table={table} />;
```

`onSearchChange` receives a patch, never the whole search: defaults come back as `undefined` so the
URL only carries what differs from them, and any change to the sort, search or page size also
resets `page`. Turn `readPagination(search)` and `readSorting(search.sort)` into the API's query in
the feature, which keeps the package unaware of any particular backend. Query the API with
`placeholderData: keepPreviousData` and pass `isPlaceholderData` as `isFetching` so the old page
stays on screen, dimmed, until the next one arrives.

`DataTable` also takes `filters` (nodes beside the search box, such as a `FilterMenu` or `FilterCombobox`),
`selectionActions` (rendered with the selected rows while any are selected), `empty` and
`searchLabel`. Selection and column visibility are local: selection clears whenever the search
changes, because the rows it pointed to may be gone.

## Boundaries

- Behaviour only. Anything visual goes into `@project-manager/ui` as a prop-driven piece first, then
  gets wired here; `ui` never imports this package (`ui-stays-presentational` in
  dependency-cruiser).
- Router-agnostic: the app passes `search` and `onSearchChange`, so the same table works with
  TanStack Router, local state (the `/ui` catalogue does this) or anything else.
- Built to `dist/` with `tsc`, uncompiled by React Compiler. Rows and columns keep one identity
  while their state changes, so a memoizing compiler must not run over this code — `apps/web`
  limits it to its own `src/`. Cells hand plain values to components for the same reason.
- Client-side pagination and sorting are not wired; a `useClientTable` beside `useServerTable` is
  the upgrade path when a screen has a small, fully loaded list.

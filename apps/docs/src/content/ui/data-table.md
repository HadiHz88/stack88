---
title: 'Data table'
description: 'Search, sorting, pages, hidden columns and selected rows, for a list kept on a server.'
section: 'Tables'
order: 3
---

## Usage

It comes from `packages/table`, which connects [TanStack Table](https://tanstack.com/table) to the
components of this area:

```tsx
import { DataTable, useServerTable } from '@stack88/table';

const table = useServerTable({
  data: query.data?.items ?? [],
  columns,
  rowCount: query.data?.total ?? 0,
  search,
  onSearchChange,
  getRowId: (member) => member.id,
});

<DataTable isFetching={query.isPlaceholderData} table={table} />;
```

`search` holds the page, the sort and the text searched for. The table never changes it: it calls
`onSearchChange` with what is different, and you put that in the address.
[Data tables](/docs/data-tables/) builds one from the endpoint to the screen.

## What to pass

| `DataTable`        | For                                           |
| ------------------ | --------------------------------------------- |
| `table`            | what `useServerTable` returns                 |
| `searchLabel`      | the name of the search box                    |
| `filters`          | [filters](/ui/filters/) beside the search box |
| `selectionActions` | buttons for the selected rows                 |
| `isFetching`       | dims the rows while the next page loads       |
| `empty`            | what to show when there are no rows           |

The words of the table, such as "Next page", come from `TableLabelsProvider`. The web app already sets
them, in every language.

## When to use it

Use it for a list that can grow past one page. For ten rows that never change, a
[table](/ui/table/) is enough.

Say why a table is empty. "No members match your search" and "Invite your first member" are different
situations, and need different buttons.

## Change it

The behaviour is in `packages/table/src`: the columns, the toolbar and the hook. The look is in
`packages/ui`, in the [table](/ui/table/), [pagination](/ui/pagination/) and
[filters](/ui/filters/) components.

An option of TanStack Table that we do not pass on goes in `useServerTable`.

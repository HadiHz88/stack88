---
title: 'Table'
description: 'The look of a table, for a short list that loads whole.'
section: 'Tables'
order: 1
component:
  folder: table
  types: [TableSortButtonProps, TableSortDirection]
---

## Usage

There is no `Table` component. You write the HTML, and `tableVariants` gives the classes for each part:

```tsx
import { tableVariants } from '@stack88/ui';

const table = tableVariants();

<table className={table.root()}>
  <thead className={table.head()}>
    <tr>
      <th className={table.headerCell()} scope="col">
        Member
      </th>
    </tr>
  </thead>
  <tbody>
    <tr className={table.row()}>
      <td className={table.cell()}>Ada Lovelace</td>
    </tr>
  </tbody>
</table>;
```

Put it in a [card](/ui/card/) with `padding="none"`, and its first and last columns line up with the
other cards.

For a column that sorts, put a `TableSortButton` in its header and set `aria-sort` on the `<th>`.

## When to use it

Use it for a short list where people compare rows: invoices, members, results.

- For a list that needs pages, search or a server, use a [data table](/ui/data-table/).
- On a phone, hide the columns that matter least with `max-sm:hidden`. With more than three left, a
  list of cards reads better.

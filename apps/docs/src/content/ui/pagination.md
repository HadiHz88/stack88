---
title: 'Pagination'
description: 'Previous and next, with a summary of what is on screen.'
section: 'Navigation'
order: 4
component:
  folder: pagination
  types: [PaginationProps]
---

## Usage

```tsx
import { Pagination } from '@stack88/ui';

<Pagination
  canNext={end < total}
  canPrevious={page > 1}
  label="Pages of members"
  nextLabel="Next page"
  onNext={() => setPage(page + 1)}
  onPrevious={() => setPage(page - 1)}
  previousLabel="Previous page"
  summary={`${start}–${end} of ${total}`}
/>;
```

It knows nothing about pages. You work out the summary and whether there is a next one, and the summary
is read out when it changes. `children` go on the other side of the row, for a page size menu for
example.

## When to use it

A [data table](/ui/data-table/) already has one. Use this for a list you draw yourself.

Keep the page in the address, so the back button returns to it.

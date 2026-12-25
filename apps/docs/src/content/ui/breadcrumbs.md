---
title: 'Breadcrumbs'
description: 'Where this page is, with a link to every page above it.'
section: 'Navigation'
order: 3
component:
  folder: breadcrumbs
  types: [BreadcrumbsProps, BreadcrumbItemProps]
---

## Usage

```tsx
import { BreadcrumbItem, breadcrumbLinkVariants, Breadcrumbs } from '@stack88/ui';

<Breadcrumbs label="Breadcrumb">
  <BreadcrumbItem>
    <Link className={breadcrumbLinkVariants()} to="/projects">
      Projects
    </Link>
  </BreadcrumbItem>
  <BreadcrumbItem current>Atlas</BreadcrumbItem>
</Breadcrumbs>;
```

The links are your router's, with the breadcrumb's classes. The last item is the page itself, so it is
`current` and not a link.

They stay on one line. When there is no room, long names are cut and end with an ellipsis. Inside a flex
row, add `min-w-0`, or the row grows instead.

The arrows point the other way in Arabic.

## When to use it

Use them when pages are inside one another at least two levels deep. For a flat app, the
[nav bar](/ui/nav-bar/) already says where people are.

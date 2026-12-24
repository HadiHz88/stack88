---
title: 'Nav bar'
description: 'The main links of an app, with a marker on the current page.'
section: 'Navigation'
order: 1
component:
  folder: nav-bar
  types: [NavBarProps]
---

## Usage

```tsx
import { NavBar, navBarItemVariants } from '@stack88/ui';

<NavBar label={t('mainNavigation')}>
  <Link className={navBarItemVariants()} to="/projects">
    Projects
  </Link>
</NavBar>;
```

The items are your router's links with the bar's classes. The marker looks for the one with
`aria-current="page"`, which TanStack Router's `Link` sets by itself.

`label` names the bar for screen readers, since a page can have several.

## When to use it

Use it for the few pages people move between all the time. When they no longer fit on a phone, show
the icons alone with an `aria-label`, or move the least used ones to a [menu](/ui/menu/).

For parts of one page, use [tabs](/ui/tabs/).

---
title: 'Changing a component'
description: 'Edit a component in your own repository, add a variant, or build a new one the same way.'
section: 'Overview'
order: 3
---

The components are in your repository, in `packages/ui`, so you change one by editing it. There is no
theme file to override and no version to wait for.

## Find the file

Each component has a folder in `packages/ui/src/components`, and each file in it has one job:

```tree
packages/ui/src/components/button/
  button.styles.ts   the look: every class, by variant and size
  Button.tsx         the parts and how they behave
  button.types.ts    the props
  Button.spec.tsx    its tests
```

Most changes are in the `.styles.ts` file. The end of every component's page lists its files.

To change a colour, a radius or a font everywhere, do not edit components. Change
[the theme](/ui/theming/).

## Change one place only

A component takes a `className`, and yours wins over its own:

```tsx
<Button className="w-full">Sign in</Button>
```

That suits position and width. If you write the same colours or sizes twice, make a variant.

## Add a variant

Styles are written with [Tailwind Variants](https://www.tailwind-variants.org). Add yours beside the
others:

```ts title="packages/ui/src/components/badge/badge.styles.ts"
variant: {
  neutral: 'bg-surface-subtle text-muted inset-ring inset-ring-line',
  // …
  info: 'bg-info/12 text-info inset-ring inset-ring-info/25',
},
```

The props come from these styles, so `<Badge variant="info">` is typed and suggested at once.

- **Use roles**, such as `text-info`, and never a colour such as `text-blue-600`. Roles change with the
  theme.
- **Use `ps-4` and `text-start`**, not `pl-4` and `text-left`, so the component mirrors in Arabic.

## Use more of Base UI

Many components wrap one from [Base UI](https://base-ui.com) and pass on only the props the
apps need. When you need another, read its page, linked from ours, then add the prop to `.types.ts`
and pass it through.

## Add a component

1. Create the folder with the same files.
2. Export it by name from `packages/ui/src/index.ts`.
3. Add it to the catalogue in `apps/web/src/features/ui-catalog`, to see it in both themes.

Keep it to what it looks like. A component in this package receives its data and its words as props. One
that fetches something belongs to a [feature](/docs/feature-anatomy/) of the app.

## See the change

With `pnpm dev` running, the package rebuilds as you save. Open `http://localhost:5174/ui`, where the
catalogue shows every component.

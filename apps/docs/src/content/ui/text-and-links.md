---
title: 'Text and links'
description: 'One component for every kind of text, and one set of classes for links.'
section: 'Display'
order: 1
component:
  folder: 'typography'
  types: ['TextProps', 'TypographyVariant', 'TypographyTone', 'TypographyWeight']
---

## Usage

```tsx
import { Text } from '@stack88/ui';

<Text variant="title">Your plan</Text>
<Text>Ten seats, billed on the first of each month.</Text>
<Text tone="muted" variant="small">The next invoice is on 1 January.</Text>
```

You say what the text is for, and the variant sets its font, size, weight and spacing. Do not write
`text-sm` or `font-medium` in a component: a lint rule stops it, so the same kind of text looks the same
everywhere.

## Which variant

| Variant      | For                                       |
| ------------ | ----------------------------------------- |
| `display`    | a page with one message, such as a 404    |
| `headline`   | the title of an article                   |
| `title`      | the title of an app page                  |
| `section`    | a section of an article                   |
| `heading`    | a card or a group                         |
| `subheading` | a dialog title, a settings section        |
| `brand`      | the product's name beside its logo        |
| `lede`       | the paragraph under a large title         |
| `body`       | running text, the default                 |
| `small`      | descriptions, dates, dense lists          |
| `label`      | a name in a row, navigation               |
| `eyebrow`    | a short line above a title                |
| `caption`    | hints and the least important text        |
| `mono`       | a command, a path or a version on its own |
| `code`       | code inside a sentence                    |

`lede`, `eyebrow` and `caption` are muted unless you pass a `tone`.

## Choose the element too

A variant sets the look and also a default element: `title` is an `<h1>`, `heading` an `<h2>`, `body` a
`<p>`. When the page's outline needs another one, change the element and keep the look:

```tsx
<Text render={<h2 />} variant="title">
  Members
</Text>
```

A page has one `<h1>`, and heading levels do not skip.

## Links

`linkVariants` gives the classes, and your router gives the link:

```tsx
import { linkVariants } from '@stack88/ui';

<Link className={linkVariants()} to="/terms">
  terms
</Link>;
```

Without a `size`, a link takes the size of the sentence around it. Pass `md` or `sm` when it stands on
its own.

A link goes somewhere. For something that happens on the page, use a [button](/ui/button/).

## Without the component

`typography({ variant: 'small' })` returns the classes, for an element you cannot replace. In Astro, write
the class itself: `class="type-small text-muted"`.

To change how a kind of text looks in every app, edit it once in
`packages/tailwind-config/typography.css`.

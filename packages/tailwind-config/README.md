# @monostack-kit/tailwind-config

One file: `theme.css`, a Tailwind v4 stylesheet defining `@custom-variant dark (&:is(.dark *));`,
light/dark CSS variables, a sans font stack, semantic color tokens (`canvas`, `surface`,
`surface-subtle`, `ink`, `muted`, `line`, `accent`, `accent-ink`, `danger`, `danger-ink`, `success`,
`warning`, `info`, `ring`), `--ease-enter`, and base ergonomics (`scrollbar-gutter: stable`,
`touch-action: manipulation`, and `prefers-reduced-motion: reduce`). Tailwind turns each color token
into utilities (`bg-canvas`, `text-ink`, `border-line`, etc.).

An app imports it from its own CSS entry, after Tailwind itself:

```css
@import 'tailwindcss';
@import '@monostack-kit/tailwind-config/theme.css';
```

There is no JavaScript config: v4 reads the theme from the stylesheet. That has two consequences.

- **Prettier needs the path to the stylesheet.** `prettier-plugin-tailwindcss` only knows the custom
  tokens if it is told where they are, so the root `.prettierrc.json` has a `tailwindStylesheet`
  override per Tailwind consumer (`apps/web/src/styles/global.css`,
  `apps/showcase/src/styles/global.css`, `packages/ui/**`). Without it, `bg-canvas` is treated as an
  unknown class and sorted into the wrong place — and a new Tailwind app needs its own override
  entry added there.
- **Turborepo tracks `packages/tailwind-config/*.css`** in `globalDependencies`, so editing a token
  invalidates every cached build rather than shipping stale CSS.

Add a token when two apps need it. One-app values belong in that app's `global.css`; anything with
semantics beyond a palette (spacing scales, component classes) is a decision to make with a real
design, not here.

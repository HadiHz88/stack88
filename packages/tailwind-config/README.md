# @monostack-kit/tailwind-config

One file: `theme.css`, a Tailwind v4 `@theme` block with the tokens web and showcase share — a sans
font stack and six colors (`canvas`, `surface`, `ink`, `muted`, `line`, `accent`). Tailwind turns each
into utilities, so `--color-canvas` is `bg-canvas`, `text-canvas`, `border-canvas`.

An app imports it from its own CSS entry, after Tailwind itself:

```css
@import 'tailwindcss';
@import '@monostack-kit/tailwind-config/theme.css';
```

There is no JavaScript config: v4 reads the theme from the stylesheet. That has two consequences.

- **Prettier needs the path to the stylesheet.** `prettier-plugin-tailwindcss` only knows the custom
  tokens if it is told where they are, so the root `.prettierrc.json` has a `tailwindStylesheet`
  override per Tailwind app (`apps/web/src/styles/global.css`,
  `apps/showcase/src/styles/global.css`). Without it, `bg-canvas` is treated as an unknown class and
  sorted into the wrong place — and a new Tailwind app needs its own override entry added there.
- **Turborepo tracks `packages/tailwind-config/*.css`** in `globalDependencies`, so editing a token
  invalidates every cached build rather than shipping stale CSS.

The package is referenced from CSS, never imported by TypeScript, which is why knip is told to ignore
it (`ignoreDependencies` in `knip.json`) — the same goes for `tailwindcss` itself.

Add a token when two apps need it. One-app values belong in that app's `global.css`; anything with
semantics beyond a palette (spacing scales, component classes) is a decision to make with a real
design, not here.

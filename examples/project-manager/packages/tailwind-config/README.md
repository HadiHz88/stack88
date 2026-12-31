# @project-manager/tailwind-config

The whole design system for every Tailwind workspace, as Tailwind v4 stylesheets. Browse it
rendered at `/ui` in the web app's dev server.

An app imports the single entry, `theme.css`, from its own CSS entry after Tailwind itself:

```css
@import 'tailwindcss';
@import '@project-manager/tailwind-config/theme.css';
```

`theme.css` only imports the other files, in this order: `fonts.css`, then `core.css`, which imports
the remaining five. Each one changes for a different reason:

| File             | Holds                                                                                                                 | Edit it to…                     |
| ---------------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| `fonts.css`      | The `@fontsource-variable/*` imports                                                                                  | change a typeface               |
| `palette.css`    | The `primary-50…950` ramp                                                                                             | rebrand                         |
| `colors.css`     | The `dark` variant, light and dark role mappings, and their Tailwind colour names                                     | change which step a role uses   |
| `tokens.css`     | Font stacks, type scale, tracking, spacing, containers, radii, shadows, insets, easing                                | adjust the design scale         |
| `typography.css` | The text styles, one `type-<role>` utility per role                                                                   | change how a kind of text looks |
| `base.css`       | Page defaults (`scrollbar-gutter`, body font and colours, `::selection`, `touch-action`) and `prefers-reduced-motion` | change global element defaults  |

`theme.css` is the entry. `core.css` is exported too, for an app that serves the fonts another way
and names them in its own `--font-sans` and `--font-display` (`apps/docs` does, through Astro's
Fonts API). No other part is exported: alone it would leave the theme half-defined. Keep the
files flat in this folder — Turborepo's `globalDependencies` and the package's `files` both match
`*.css` here.

## Two layers: palette and roles

Colours are defined in two layers, and components only ever use the second.

1. **Palette** — raw ramps. `primary-50…950` is the brand violet, declared in `@theme static` so
   every step exists as a CSS variable. Greys and status hues come from Tailwind's own ramps
   (`neutral`, `white`, `red`, `green`, `amber`, `sky`). Neutrals are pure greys with no tint:
   backgrounds are white or black shades, and colour is kept for things that act or report state.
2. **Roles** — `canvas`, `surface`, `ink`, `accent`, … in `:root` and `.dark`, each pointing at a
   palette step (`--accent: var(--color-primary-600)` in light, `primary-400` in dark).

Dark mode is one block of role reassignments, never `dark:` classes in components. Rebranding is
replacing the `primary` ramp; the role mapping stays. Ramp utilities like `bg-primary-200` still
exist for charts and illustrations, but `@project-manager/ui` and feature components use roles only —
a ramp step written into a component does not switch with the theme.

## Tokens

| Group      | Tokens                                                                                                                                     | Utilities                        |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------- |
| Palette    | `primary-50` … `primary-950`, plus Tailwind's `neutral`, `white`, `red`, `green`, `amber`, `sky` ramps                                     | charts and illustrations only    |
| Neutrals   | `canvas`, `surface`, `surface-subtle`, `line`, `line-strong`, `muted`, `ink`                                                               | `bg-canvas`, `text-ink`, …       |
| Accent     | `accent`, `accent-strong` (edges and pressed), `accent-subtle` (tinted fills), `accent-ink` (text on accent), `ring`                       | `bg-accent`, `ring-ring`, …      |
| Status     | `success`, `warning`, `info`, `danger`, `danger-strong`, `danger-ink`                                                                      | `text-danger`, …                 |
| Fonts      | `sans` (Instrument Sans), `display` (Bricolage Grotesque, optical sizes), both with Noto Sans Arabic, `mono` (system)                      | `font-display`, …                |
| Type scale | `xs` 12, `sm` 14, `base` 16, `lg` 18, `xl` 21, `2xl` 24, `3xl` 36, `4xl` 48, `5xl` 60, `6xl` 72 (px), each with its own line height        | `text-xl`, …                     |
| Tracking   | `tighter`, `tight`, `normal`, `wide`                                                                                                       | `tracking-tight`, …              |
| Spacing    | 4px base unit, plus fluid `gutter` (page side padding) and `section` (vertical rhythm between page sections)                               | `p-4`, `px-gutter`, `py-section` |
| Containers | `prose` (40rem), `page` (72rem)                                                                                                            | `max-w-page`, …                  |
| Radius     | `xs` 4, `sm` 6, `md` 8, `lg` 12, `xl` 16, `2xl` 22 (px), graded by size: badges `xs`, buttons and inputs `sm`–`lg`, cards `xl`             | `rounded-xl`, …                  |
| Shadows    | `ledge-sm`, `ledge` (a hard edge under raised controls; recolour with `shadow-<colour>`), `raised` (cards), `overlay` (popovers and menus) | `shadow-ledge`, …                |
| Insets     | `well` (the recessed top edge of inputs)                                                                                                   | `inset-shadow-well`              |
| Easing     | `enter` (things appearing), `press` (things being pushed)                                                                                  | `ease-press`, …                  |

Tailwind's default type scale is replaced by the classic 12–72 scale; its default colours,
breakpoints, and the rest of its theme are untouched.

## Text styles

`typography.css` is the one place a text style is written: face, size, line height, weight, tracking
and wrapping, by role. React code uses `<Text variant="small">` from `@project-manager/ui`, which picks the
element too; Astro markup and class strings use the utility itself, `class="type-small text-muted"`.
A role carries no colour, except the tint behind `code`.

| Role         | For                                               | Size (px), weight                            |
| ------------ | ------------------------------------------------- | -------------------------------------------- |
| `display`    | a hero or a page that is one message, such as 404 | 48, 60 from `sm`, 72 from `lg`, bold         |
| `headline`   | the title of an article or a documentation page   | 32 to 48 with the screen, 60 from `sm`, bold |
| `title`      | the title of an app page, a landing page section  | 36, bold                                     |
| `section`    | a section of an article                           | 28, bold                                     |
| `heading`    | a card or a group                                 | 21, semibold                                 |
| `subheading` | a dialog title, a settings section                | 18, semibold                                 |
| `brand`      | the product name beside its logo                  | 18, bold                                     |
| `lede`       | the paragraph under a large title                 | 18                                           |
| `body`       | running text                                      | 16                                           |
| `small`      | descriptions, metadata, dense lists               | 14                                           |
| `label`      | field labels, names in a row, navigation          | 14, medium                                   |
| `eyebrow`    | a short line above a title, a list's own heading  | 14, semibold                                 |
| `caption`    | hints and the least important text                | 12                                           |
| `mono`       | a command, a path or a version on its own         | 14, monospace                                |
| `code`       | code inside a sentence, on a tinted chip          | 0.8125 of the text around it                 |

A weight or a one-off size can still follow a role in Astro markup (`type-caption font-medium`),
because Tailwind sorts these utilities first. In TypeScript the `arch/no-raw-typography` lint rule
rejects raw size, weight, line height and tracking classes; oxlint does not read Astro markup, so
there it is a convention. Controls in `@project-manager/ui`, such as buttons and inputs, keep their own
sizes, which follow their height.

A new role goes in `typography.css` and in the `Text` recipe; a test fails when the two differ.

## Changing the theme

- **Colours**: to rebrand, replace the eleven `--color-primary-*` steps in `palette.css`. To change
  what a role uses, point it at another palette step in `:root` or `.dark` in `colors.css`. Keep `accent-strong` two steps
  darker than `accent`, since it draws the edge under primary buttons.
- **A new named token** in `tokens.css` that `@project-manager/ui` uses in class names (a shadow, a font, a
  spacing step) must also go into `twMergeConfig` in `packages/ui/src/styles/tv.utils.ts`.
  Otherwise the class merger misreads it — for example treating `shadow-ledge` as a shadow colour
  and dropping it next to `shadow-accent-strong`.
- **Fonts** come from `@fontsource-variable/*` packages imported in `fonts.css`. Vite and
  Astro bundle the `woff2` files, so they load from the app's own origin and fit the web app's
  `font-src 'self'` policy. Swapping a family means swapping the import and the `--font-*` value.
- **Arabic** text falls through both stacks to Noto Sans Arabic, whose `unicode-range` keeps it from
  loading on Latin-only pages. `base.css` turns letter-spacing off under `:lang(ar)`, because
  tracking pulls joined Arabic letters apart.

## Tooling notes

There is no JavaScript config: v4 reads the theme from the stylesheet. That has two consequences.

- **Prettier needs the path to the stylesheet.** `prettier-plugin-tailwindcss` only knows the custom
  tokens if it is told where they are, so the root `.prettierrc.json` has a `tailwindStylesheet`
  override per Tailwind consumer (`apps/web/src/styles/global.css`,
  `apps/showcase/src/styles/global.css`, `packages/ui/**`). Without it, `bg-canvas` is treated as an
  unknown class and sorted into the wrong place — and a new Tailwind app needs its own override
  entry added there.
- **Turborepo tracks `packages/tailwind-config/*.css`** in `globalDependencies`, so editing a token
  invalidates every cached build rather than shipping stale CSS.

One-app values belong in that app's `global.css`; a token goes here when it is part of the shared
visual language.

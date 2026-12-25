---
title: 'Theming and dark mode'
description: 'Rebrand by replacing one colour ramp. Dark mode, fonts and Arabic follow from the same stylesheet.'
section: 'Overview'
order: 2
---

The whole design system is a handful of Tailwind v4 stylesheets in `packages/tailwind-config`. The
web app, the showcase and `packages/ui` all read them, so a colour is changed in one place.

```tree
packages/tailwind-config/
  theme.css       the entry an app imports
  fonts.css       the typefaces
  palette.css     the brand ramp, `primary-50` to `primary-950`
  colors.css      what each role points at, in light and in dark
  tokens.css      type scale, spacing, radii, shadows, easing
  typography.css  how each kind of text looks
  base.css        page defaults and reduced motion
```

## Rebrand

Replace the eleven steps of the `primary` ramp:

```css title="packages/tailwind-config/palette.css"
@theme static {
  --color-primary-50: oklch(0.97 0.016 300);
  --color-primary-100: oklch(0.94 0.035 300);
  /* … */
  --color-primary-950: oklch(0.22 0.09 295);
}
```

Buttons, links, focus rings and text selection follow, in both themes. Check two
things afterwards. The text on a button is white in light mode, so `primary-600` has to be dark
enough to read it on. And `accent-strong` draws the hard edge under a primary button, so keep it two
steps darker than `accent`.

`pnpm --filter @my-app/web dev` serves a catalogue of every component and token at
`http://localhost:5174/ui`. It exists only in development, and it is the quickest place to judge a
new ramp.

## Components use roles, not colours

A component never names a step of the ramp. It names a role, and the role decides which step:

```css title="packages/tailwind-config/colors.css"
:root {
  --surface: var(--color-white);
  --ink: var(--color-neutral-950);
  --accent: var(--color-primary-600);
}

.dark {
  --surface: var(--color-neutral-900);
  --ink: var(--color-neutral-50);
  --accent: var(--color-primary-400);
}
```

| Roles                                                    | For                              |
| -------------------------------------------------------- | -------------------------------- |
| `canvas`, `surface`, `surface-subtle`                    | the page, cards, quiet fills     |
| `ink`, `muted`                                           | text and secondary text          |
| `line`, `line-strong`                                    | borders                          |
| `accent`, `accent-strong`, `accent-subtle`, `accent-ink` | what a person can act on         |
| `danger`, `danger-strong`, `danger-ink`                  | destructive actions and failures |
| `success`, `warning`, `info`                             | status                           |
| `ring`                                                   | the focus ring                   |

So `bg-surface text-ink` is right in both themes with no `dark:` class. `bg-primary-600` still
exists, for charts and illustrations, but it does not change with the theme.

### Add a role

Declare it in both themes, then give it a Tailwind name:

```css title="packages/tailwind-config/colors.css"
:root {
  --highlight: var(--color-amber-100);
}

.dark {
  --highlight: var(--color-amber-900);
}

@theme inline {
  --color-highlight: var(--highlight);
}
```

`bg-highlight` now works everywhere. A new shadow, font or spacing name in `tokens.css` takes one
more step: add it to `twMergeConfig` in `packages/ui/src/styles/tv.utils.ts`, or the class merger
may drop it when two classes meet.

## Dark mode

The account menu offers light, dark and system. Three details are already handled:

- **No flash on load.** `apps/web/public/theme.js` runs before the first paint and puts `dark` on
  `<html>`. It is a file rather than an inline script because the Content-Security-Policy refuses
  inline scripts.
- **The choice is remembered** in `localStorage`, and storage that is blocked falls back to system.
- **System means system.** The page follows the operating system while it is open, not only when it
  loads.

Read or change the mode from a component through the store:

```ts
const mode = useThemeStore((state) => state.mode);
const setMode = useThemeStore((state) => state.setMode);
```

## Fonts

`fonts.css` imports three families from `@fontsource-variable/*`: Instrument Sans for text,
Bricolage Grotesque for headings and Noto Sans Arabic. The files are bundled with the app, so no
request goes to a font service. To change a family, swap its import and its name in the
`--font-sans` or `--font-display` stack in `tokens.css`.

Keep the Arabic family in both stacks. Its files load only on pages that contain Arabic, and
`base.css` turns letter spacing off there, since it would pull joined letters apart.

## The tab icon

Each web app has its own, in `public/favicon.svg`. To use your logo, replace that file in `apps/web`
and `apps/showcase`. Keep the name and nothing else changes. A square with few details reads best, since
browsers show it at about 16 pixels.

The desktop app's icon is separate: replace `apps/web/src-tauri/app-icon.svg` and run
`pnpm --filter @stack88/web exec tauri icon src-tauri/app-icon.svg`. The web app's README says which of
the files it writes to keep.

## What does not read the stylesheet

Three places cannot use CSS variables and keep their own copy of a few colours. The emails hold the
accent, so change that one when you rebrand. The other two do not use it, and matter when you
change the greys:

| File                                               | Why                                             |
| -------------------------------------------------- | ----------------------------------------------- |
| `apps/api/src/core/mail/mail.constants.ts`         | mail clients read neither variables nor `oklch` |
| `apps/mobile/src/shared/styles/theme.constants.ts` | React Native has no stylesheet                  |
| `apps/web/src-tauri/src/main.rs`                   | the desktop window is painted before the page   |

The mobile app has a light theme only, and so does the showcase.

The [theme README](https://github.com/HadiHz88/stack88/blob/master/packages/tailwind-config/README.md)
lists every token.

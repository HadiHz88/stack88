# @project-manager/ui

Shared React web primitives built on `@base-ui/react`, `@phosphor-icons/react`, `sonner`, and
`tailwind-variants`, styled exclusively with semantic tokens from `@project-manager/tailwind-config`.

## Structure

Each primitive owns its own directory under `src/components/<name>/`, split by file role:

- `*.styles.ts` — `tailwind-variants` (`tv`) recipes and style helpers (via `src/styles/tv.utils.ts`)
- `*.types.ts` — `import type`-only prop and variant types
- `*.constants.ts` — immutable leaf constants when needed
- `PascalCase.tsx` — thin React component (one component per file)
- `PascalCase.spec.tsx` — colocated component tests

## Usage

Import the stylesheet once in your app's Tailwind entry CSS so Tailwind v4 scans the compiled
components for utility classes:

```css
@import 'tailwindcss';
@import '@project-manager/tailwind-config/theme.css';
@import '@project-manager/ui/styles.css';
```

Then import primitives from `@project-manager/ui`:

```tsx
import {
  Avatar,
  Badge,
  BreadcrumbItem,
  Breadcrumbs,
  Button,
  Callout,
  Card,
  Checkbox,
  CheckboxField,
  ComboboxField,
  ConfirmDialog,
  Dialog,
  FilterCombobox,
  FilterMenu,
  FormField,
  LabelledSeparator,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  NavBar,
  NumberField,
  OtpField,
  Pagination,
  PasswordField,
  RadioCard,
  RadioGroup,
  SearchInput,
  SegmentedControl,
  SegmentedControlItem,
  SelectField,
  Separator,
  Spinner,
  Switch,
  SwitchField,
  Tab,
  Tabs,
  TabsList,
  TabsPanel,
  Text,
  TextareaField,
  toast,
  Toaster,
} from '@project-manager/ui';
```

## Text

`Text` writes a piece of text by what it is, not by its size: `<Text variant="small" tone="muted">`.
The variant also picks the element (`title` is an `h1`, `lede` a `p`); `render` swaps it without
losing the style, `<Text render={<dt />} variant="label">`. `tone` sets the colour, and `lede`,
`eyebrow` and `caption` are muted unless told otherwise. `weight` overrides the role's weight.
`typography()` returns the same classes for an element `Text` cannot render, such as a router link.

The styles live in `@project-manager/tailwind-config`'s `typography.css`, whose README lists every role.

## Icons

Apps get icons from `@project-manager/ui/icons`, never from an icon library directly (the
`apps-import-icons-through-ui` dependency-cruiser rule enforces it), so every app shares one set and
one version:

```tsx
import { GearSixIcon } from '@project-manager/ui/icons';

<GearSixIcon aria-hidden="true" className="size-5" weight="bold" />;
```

The set is [Phosphor](https://phosphoricons.com), in six weights: `regular` for interface chrome,
`fill` for status icons (callouts, toasts), `bold` for small spinners. Icons size to `1em` by
default; set `size-*` to fix it. `src/icons.ts` is generated — it lists every `*Icon` export by
name, because barrels here never use `export *`. After upgrading `@phosphor-icons/react`, run
`pnpm --filter @project-manager/ui generate:icons`. Unused icons are tree-shaken out of app builds.

The package type-checks with `Bundler` module resolution (`@project-manager/ts-config/web.json`), like
the apps that consume it. Under `NodeNext`, Phosphor's declarations re-export through
extensionless paths and every icon type silently becomes `any`.

## Menus

`Menu` wraps Base UI's menu: `MenuTrigger` takes a `render` prop to become any button,
`MenuContent` portals and positions the popup (end-aligned below the trigger by default), and
`MenuLinkItem` renders a router link the same way. `MenuRadioGroup` and `MenuRadioItem` keep the
menu open on selection, so settings such as theme or language can be changed in place; plain
`MenuItem`s close it. `MenuCheckboxItem` toggles one option and stays open the same way.
`tone="danger"` marks destructive items.

`Avatar` shows initials until `src` loads, and always carries `name` as its accessible label.

## Navigation and tabs

`NavBar` is a `nav` of links with a raised marker behind the current one. It takes a `label` and any
links as children: pass `navBarItemVariants()` to the router's `Link` as `className`, and make sure
the current link carries `aria-current="page"` (TanStack Router sets it).

`Tabs`, `TabsList`, `Tab` and `TabsPanel` switch panels inside one page. `keepMounted` on a panel
keeps what was typed in it, and `activateOnFocus` on the list opens a tab as the arrow keys reach
it: use it when a panel shows at once, not when it has to load. A long list scrolls sideways on a
narrow screen. Links between pages belong in a `NavBar`, never in tabs.

`Breadcrumbs` is a `nav` around an ordered list, one `BreadcrumbItem` per page. Links inside take
`breadcrumbLinkVariants()`; the last item is `current`, which is text, not a link. The trail stays on
one line: when it does not fit, the pages share the width evenly, so short names stay whole and long
ones are cut.

`NavBar`, `Tabs` and `SegmentedControl` share `SlidingIndicator`, which is internal to the package. It slides
when another item becomes active and moves at once when the same item moves: a resize, a late font,
another language or a flipped direction. With no active item it hides.

## Fields and links

`FormField` takes an optional `action` node that sits inside the input's end edge. `PasswordField`
uses it for a show/hide toggle; it takes a `revealLabel` (one label, with `aria-pressed` carrying
the state) because the package holds no product copy. `TextareaField` is the multi-line one, with the
same label, description and error. `linkVariants()` styles inline text links;
pass it to the router's `Link` as `className`, with `size: 'sm'` for links under a field.

`ComboboxField` picks several options by typing, and shows each as a chip. It filters `options` by the
text itself, so a fixed list needs nothing more. For a list on a server, pass `onSearchChange`, fetch
there and hand the results back as `options`, with `loading` while they are on the way: what is
already loaded narrows at once, and a chosen option stays a chip when the results no longer hold it.
`emptyMessage` fills the popup when nothing matches, so it also carries "searching" and error copy.
`max` greys out the rest once enough are picked.

`SelectField` picks one option from a short, fixed list. For two or three short labels a
`SegmentedControl` shows them all at once; for a long list, let people type instead.

`NumberField` holds a `number`, or `null` when it is empty, so an empty box is never read as zero.
Pass `locale` and `format` (any `Intl.NumberFormatOptions`) and it shows and reads numbers the way
that language writes them. `min`, `max` and `step` bound the buttons and the arrow keys, and a typed
number is brought inside the bounds when the field loses focus. `decrementLabel` and
`incrementLabel` name its two buttons.

`OtpField` takes a one-time code, one character per box, held as a single string. Pasting or
autofilling the whole code fills every box, spaces and dashes are dropped, and Arabic digits are
turned into the ones a server expects. The boxes run left to right in every language, because a code
does. `slotLabel` names each box for a screen reader. `autoSubmit` sends the form once the last box
is filled: leave it off when the form holds anything else to answer. A code that can hold letters, such as
a backup code, takes `characters="alphanumeric"`; one of no fixed length belongs in a `FormField`.

`CheckboxField` and `SwitchField` put a label, description and error beside the control, and the
label toggles it. A checkbox waits for its form to be saved; a switch takes effect as soon as it
moves. `Checkbox` and `Switch` alone need an `aria-label`. `LabelledSeparator` is the "or" between
two ways of doing the same thing.

## Dialogs and tables

`ConfirmDialog` is a controlled alert dialog for an action that is hard to undo: `title` names the
action as a question, `description` says what happens, and `tone="danger"` turns the confirm button
red. It stays open while `loading`, so the caller closes it when the request settles. `Dialog` is the
general one: it takes the same `open`, `onOpenChange`, `title` and `description`, and its children
are the body, usually a form ending in `DialogActions` with a `DialogClose` and a submit `Button`.
`RadioGroup` with `RadioCard`s picks one of a few options that each need a sentence of explanation;
a `SegmentedControl` stays the choice for short labels.

`tableVariants()` is a slot recipe, not a component: spread `root`, `head`, `headerCell`, `row`
and `cell` onto native `<table>` elements. Inside `Card padding="none"` the first and last cells
line up with the card's own padding.

The pieces around a table are here too, each driven only by props: `TableSortButton` (a header
button showing `asc`, `desc` or `false`), `Checkbox` (with `indeterminate`), `SearchInput`,
`FilterMenu` (one-of-many choice with an "all" option, showing the active value on its trigger),
`FilterCombobox` (the same with a search box, for a list too long to read or kept on a server) and
`Pagination` (a summary, previous and next, and a slot for extra controls). None of them hold table
state: `@project-manager/table` wires them to TanStack Table and the URL.

`Toaster` renders what `toast()` sends, once, at the root of the app. It takes its words as props
(`label` for the region, `closeLabel` for each toast's close button), and every toast can be closed by
hand. A toast also takes a `description` and an `action`, such as Undo; keep anything the user must
answer in a dialog, since a toast leaves on its own.

## Visual language

Things you press are raised: buttons sit on a hard `shadow-ledge` and drop onto it (`active:
translate-y-0.5 active:shadow-none`), and the selected segment of a segmented control is lifted
the same way. Things you type into are recessed: inputs use `inset-shadow-well`. Cards carry the
soft `shadow-raised`; menus float on `shadow-overlay`; ghost buttons and plain text stay flat. Headings
(`display` to `subheading`) and `brand` use `font-display`; everything else uses the body face. Every primitive is
rendered at `/ui` in the web app's dev server — add a new primitive there too.

## Boundaries

- Presentational React DOM primitives only — no data fetching, no routing, no app environment, and
  no product copy.
- Styled with role tokens from `@project-manager/tailwind-config` (colours, type scale, radii,
  `ledge` / `raised` / `overlay` shadows, the `well` inset) and RTL-safe logical utilities — never
  palette steps like `bg-primary-600` or `bg-neutral-100`. A new named token used here also goes into
  `twMergeConfig` in `src/styles/tv.utils.ts`.
- Built to `dist/` with `tsc -p tsconfig.build.json` (`pnpm dev` at the root watches it).

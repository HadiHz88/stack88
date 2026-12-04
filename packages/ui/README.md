# @monostack-kit/ui

Shared React web primitives built on `@base-ui/react`, `lucide-react`, `sonner`, and
`tailwind-variants`, styled exclusively with semantic tokens from `@monostack-kit/tailwind-config`.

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
@import '@monostack-kit/tailwind-config/theme.css';
@import '@monostack-kit/ui/styles.css';
```

Then import primitives from `@monostack-kit/ui`:

```tsx
import {
  Badge,
  Button,
  Callout,
  Card,
  FormField,
  SegmentedControl,
  SegmentedControlItem,
  Separator,
  Spinner,
  Text,
  toast,
  Toaster,
} from '@monostack-kit/ui';
```

## Boundaries

- Presentational React DOM primitives only — no data fetching, no routing, no app environment, and
  no product copy.
- Styled with semantic tokens (`canvas`, `surface`, `surface-subtle`, `ink`, `muted`, `line`,
  `accent`, `danger`, `success`, `warning`, `info`, `ring`) and RTL-safe logical utilities.
- Built to `dist/` with `tsc -p tsconfig.build.json` (`pnpm dev` at the root watches it).

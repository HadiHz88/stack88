# @monostack-kit/ui

A reserved boundary, deliberately empty: no components, no build, no dependencies. It exists so that
the first component two apps need has an obvious home instead of being copied.

What may live here: presentational React components that carry no product knowledge and read no
environment — buttons, fields, layout primitives — styled with the tokens from
`@monostack-kit/tailwind-config` so they look the same in every consumer.

What may not: anything that fetches, anything that knows a route or a domain, and anything only one
app uses. React Native components too — Expo and DOM components rarely share an implementation, so
they get their own package if it ever comes to that.

Promote code out of an app when a **second** app needs the same component, not in anticipation.
Moving it means adding a `package.json` build here (mirroring `packages/schemas`: `tsc` to `dist`,
`exports` pointing at it), then importing through `@monostack-kit/ui` — never reaching into another
app's `src/`, which `pnpm depcruise` rejects.

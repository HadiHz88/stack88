# @project-manager/utils

A reserved boundary, deliberately empty: no code, no build, no dependencies. It exists so that the
first helper two apps need has an obvious home instead of being copied.

What may live here: pure, framework-independent functions — no React, no Nest, no Astro, no
`process.env`, no `window`, no I/O. Formatting, parsing, date and string work, small type guards.
Each with a unit test, since that is the only thing that pins the behaviour two apps now depend on.

What may not: anything that holds domain logic (that belongs to the domain that owns it), anything
that reads configuration, and anything only one app uses — an app-local `lib/` or
`features/<domain>/utils/` is the right place until a second consumer appears.

Promote a helper only when that second consumer exists. Moving it means adding a build here
(mirroring `packages/schemas`: `tsc` to `dist`, `exports` pointing at it) and importing through
`@project-manager/utils`. Domain rules stay in `@project-manager/schemas` instead: a bound expressed as a
schema is checked at runtime, a bound expressed as a helper is not.

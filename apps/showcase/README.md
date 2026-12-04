# @monostack-kit/showcase

Astro 7 static site. Three locales (`en` unprefixed, `fr` under `/fr`, `ar` under `/ar`, right to
left), translations compiled by Paraglide JS, and one localized content collection. Tailwind v4
through `@monostack-kit/tailwind-config`, in the same visual language as the web app.

```sh
pnpm --filter @monostack-kit/showcase dev        # http://localhost:4321
pnpm --filter @monostack-kit/showcase build      # -> dist/
pnpm --filter @monostack-kit/showcase typecheck  # astro check
pnpm --filter @monostack-kit/showcase test       # vitest
pnpm --filter @monostack-kit/showcase run clean  # dist, .astro, generated output, inlang cache
```

`run` is required for `clean` only: pnpm 12 has a built-in `clean` command that shadows the script
under a filter.

No env vars. There is no `.env.example` because nothing here reads the environment.

## Layout

```text
astro.config.mjs             tailwind + paraglide vite plugins, Astro's built-in `i18n` block
project.inlang/settings.json inlang project: locales and the catalog path pattern
vitest.config.ts             Astro's `getViteConfig`, so tests resolve the same aliases as a build
src/
  i18n/
    i18n.constants.ts        SHOWCASE_LOCALES, DEFAULT_SHOWCASE_LOCALE, LOCALE_NAMES -- source of truth
    i18n.types.ts            Locale and Messages types
    i18n.utils.ts            isLocale type guard
    messages.utils.ts        getMessages(locale): the catalogue bound to one locale
    routes.utils.ts          localeFromUrl, localizedHref, alternateHrefs -- no generated imports
    translations/{en,fr,ar}/ namespaced JSON catalogs (common, home, posts)
  .generated/paraglide/      compiled messages -- gitignored, written by the Paraglide Vite plugin
  content.config.ts          the collection manifest
  content/posts/{en,fr,ar}/  sample markdown; locale is the first path segment
  features/posts/            posts.schema.ts, posts.data.ts, posts.types.ts, components/{PostCard,PostPage}.astro
  lib/                       content.utils.ts, date.constants.ts, date.utils.ts
  layouts/RootLayout.astro   html shell (lang, dir, head) around SiteHeader
  components/                cross-feature pieces: HomePage, SiteHeader, LocaleSwitcher, ArrowIcon
  pages/                     index.astro and posts/[slug].astro, then the same two under fr/ and ar/
  styles/global.css          tailwind entry
```

`features/<domain>/` owns everything about one domain: `<domain>.schema.ts` (the zod shape),
`<domain>.data.ts` (collection reads), `<domain>.types.ts`, `components/`. `lib/` holds
cross-feature helpers, `components/` holds components shared across features, `layouts/` the html
shells. Tests are colocated beside source as `*.spec.ts`.

## Path alias

`$/*` maps to `./src/*` (`tsconfig.json`; Astro honors tsconfig paths). Use it for every
cross-folder import; keep relative `./` imports strictly for siblings in the same folder.
`$paraglide/*` maps to `./src/.generated/paraglide/*` and is only for the generated output.

## Internationalization

`src/i18n/i18n.constants.ts` is the single source of truth for `SHOWCASE_LOCALES` and
`DEFAULT_SHOWCASE_LOCALE`. `astro.config.mjs` imports it, and `project.inlang/settings.json` must
stay aligned with it by hand; `src/i18n/settings.spec.ts` fails the run if the two drift apart.

Rules, all of which exist for a reason:

- **`.astro` files read messages through `getMessages(locale)`** from `$/i18n/messages.utils`, keyed
  by `<namespace>:<nested.key>` -- `t['home:posts.heading']()`. The same goes for `.ts` modules only
  `.astro` files reach.
- **Never call `setLocale()`.** It is process-global state and Astro renders pages concurrently, so
  two locales would race for one variable. The locale is passed explicitly, always.
- **Anything shipped to the browser imports the exact generated message modules it needs** and
  passes `{ locale }` itself, because `getMessages` wraps a barrel that re-exports every message in
  every locale. There are no islands here yet -- when the first one arrives, give it a `locale` prop
  and keep `$/i18n/messages.utils` out of its import graph.
- Paraglide's strategy is `['url', 'baseLocale']`. `urlPatterns` is deliberately unset: Paraglide's
  default already leaves the base locale unprefixed and prefixes every other locale with
  `/{locale}`, which is exactly the Astro routing below, and it also skips the `URLPattern`
  polyfill.
- A missing key throws at build time with the key name, from the `getMessages` proxy.

### Adding a locale

1. Add it to `SHOWCASE_LOCALES` in `src/i18n/i18n.constants.ts`.
2. Add it to `locales` in `project.inlang/settings.json`.
3. Create `src/i18n/translations/<locale>/` with every namespace file and every key translated.
4. Add its name, written in that language, to `LOCALE_NAMES` in the same file. The switcher shows
   every language in itself, so the names are not translated.
5. Add `src/pages/<locale>/index.astro` and `src/pages/<locale>/posts/[slug].astro`, each a
   two-line file rendering the shared component with that locale.
6. Add the sample posts under `src/content/posts/<locale>/`.

### Adding a namespace or a key

A namespace is one JSON file per locale plus one line in the `pathPattern` map in
`project.inlang/settings.json`. A key is the same nested path in **every** locale's file. Keys are
semantic nested paths (`posts.readMore`); interpolation is `{{name}}`.
`src/i18n/translations.spec.ts` fails when a locale misses a namespace or a key.

Copy with a count uses i18next plural suffixes (`count_one`, `count_other`), which Paraglide
compiles into an `Intl.PluralRules` switch. Each locale needs every form its rules use: `one` and
`other` in English and French, and all six (`zero`, `one`, `two`, `few`, `many`, `other`) in
Arabic. A missing form makes Paraglide print the bare key name, so the spec checks the forms too.

Otherwise avoid underscores in key names: the i18next storage plugin reads a trailing `_suffix` as
an i18next context or plural category and will collapse sibling keys into one message with a
`context` input.

### The i18next storage plugin is local, not a CDN URL

`project.inlang/settings.json` loads the plugin from
`./node_modules/@inlang/plugin-i18next/dist/index.js`, and the package is a devDependency of this
app. Relative `modules` entries resolve against the directory holding `project.inlang/`, the same
base as `pathPattern`, and inlang reads them straight off disk instead of through `fetch`.

The inlang docs and every template use a jsDelivr URL instead. That form makes the build depend on
the network, and it fails in a bad way: with no cached plugin and no network, Paraglide does not
error -- it emits an **empty** catalogue, writes that to its own cache, and the build dies much later
at render time with `[i18n] Unknown message "..."`. The empty result is then reused by later builds
because the inputs have not changed. Pinning the plugin as a normal dependency removes that whole
class of failure: the version is in `pnpm-lock.yaml`, and `astro build` with `fetch` disabled
produces a fully translated site (verified).

`project.inlang/cache/` still holds Paraglide's own compile-output cache and stays gitignored --
both by inlang's generated `.gitignore` and by `apps/showcase/.gitignore`, so the rule also holds
on a fresh clone. `pnpm --filter @monostack-kit/showcase run clean` wipes it.

## Routing

Astro's built-in `i18n` config with `prefixDefaultLocale: false`, plus one page file per locale.
There is no route-generating integration: `src/pages/fr/index.astro` exists as a real file and is
two lines, because the page body lives in a shared component under `src/components/`.

`src/i18n/routes.ts` is plain string work -- slugs are shared across locales, so localizing a path
is prefixing it:

- `localeFromUrl(url)` -- the locale a URL belongs to. A leading `/en` is a normal segment, since the
  default locale is never prefixed.
- `localizedHref('/posts/x', { locale })` -- a canonical Astro path, prefixed for one locale.
- `alternateHrefs(url)` -- the same page in every locale, for the switcher (and for `hreflang`
  tags once `astro.config.mjs` gets a `site`).

It imports nothing generated, so `tests/i18n/routes.test.ts` covers it without a Paraglide compile.
`getTextDirection` comes from `$paraglide/runtime.js`, imported by `RootLayout.astro` directly.

## Design and right to left

The page uses the shared theme's role tokens, fonts, ledge shadows and raised cards, so it matches
the web app without depending on `@monostack-kit/ui`. Those are React components, and this site
renders none. For the same reason `SiteHeader` and `ArrowIcon` inline the two Phosphor paths they
need. Reach for `ui` only if a React integration ever arrives.

`<html dir>` comes from Paraglide's `getTextDirection(locale)`, so Arabic mirrors on its own as long
as styles stay logical: `ps-*`/`ms-*`/`start-*`, never `pl-*`/`ml-*`/`left-*`. Arrows that mean back
or forward flip with `rtl:-scale-x-100` (`ArrowIcon` takes the direction). Inline code in a post is
isolated left to right, so paths and identifiers read correctly inside Arabic sentences.

## Content collections

`src/content.config.ts` is a manifest: one `defineCollection` per source, importing each feature's
`schema.ts`, with no fetch or mapping logic of its own. The `posts` collection uses Astro's `glob`
loader over `src/content/posts/**/*.md`, and because the locale is the first path segment the entry
ids come out as `<locale>/<slug>`.

That id shape is the whole localization mechanism. `byLocale(locale)` in `$/lib/content` is a prefix
filter on the id -- there is no per-entry locale field that could disagree with it -- and `toSlug`
takes the other half. `features/posts/data.ts` is the only place that calls `getCollection`.

The markdown under `src/content/posts/` is placeholder sample content, present so the collection is
actually exercised. The same slug exists in every locale.

## Deliberately left out

Each of these is a documented seam, not an oversight.

- **A route-generating integration and a translated-route manifest.** An Astro integration can
  inject locale-prefixed routes from `src/pages/` and map translated slugs
  (`/projects/[slug]` -> `/fr/projets/[slug]`). Bring one in when translated slugs are wanted, or
  when hand-writing one page file per locale stops being cheaper than validating a manifest --
  roughly past half a dozen pages.
- **Remote/CMS content loaders.** A `src/lib/content-loader.ts` helper can expose localized
  collection loaders that call a feature's `api.ts` over `fetch` and write `<locale>/<key>` entries
  into the store. They are the drop-in replacement for the `glob` loader in `content.config.ts` when
  posts come from the API -- `byLocale`, `data.ts` and the pages do not change.
- **Client islands.** No React integration, no `<script>` blocks. When the first island lands, pass
  it `locale` as a prop and import individual generated message modules inside it.
- **Dark mode.** The theme's `.dark` roles exist, but nothing sets the class: doing so before first
  paint needs an inline `<script>`, and the site ships none yet.
- **SEO beyond `<title>` and `<meta name="description">`.** No canonical URLs, no Open Graph, no
  JSON-LD, no sitemap, no `hreflang` links -- all of them need a `site` in `astro.config.mjs`, since
  search engines ignore relative `hreflang` hrefs. `alternateHrefs` already computes what the tags
  need, so they come back together with `site`.
